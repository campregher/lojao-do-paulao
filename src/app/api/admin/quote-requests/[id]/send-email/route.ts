import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { sendQuoteProposalEmail } from "@/lib/email";
import { getBaseUrl } from "@/lib/utils";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  const { id } = await params;
  const quoteRequest = await prisma.quoteRequest.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true } } },
  });

  if (!quoteRequest) {
    return NextResponse.json({ error: "Cotação não encontrada" }, { status: 404 });
  }

  if (!quoteRequest.adminFreightValue || !quoteRequest.adminCarrierName) {
    return NextResponse.json(
      { error: "Defina o valor do frete e a transportadora antes de enviar" },
      { status: 400 },
    );
  }

  const result = await sendQuoteProposalEmail(quoteRequest.user.email, {
    quoteNumber: quoteRequest.quoteNumber,
    totalBoxes: quoteRequest.totalBoxes,
    freightValue: quoteRequest.adminFreightValue,
    carrierName: quoteRequest.adminCarrierName,
    notes: quoteRequest.adminNotes ?? undefined,
    quoteUrl: `${getBaseUrl()}/cotacoes/${quoteRequest.id}`,
  });

  if (!result.sent) {
    return NextResponse.json(
      { error: "RESEND_API_KEY não configurada — e-mail não enviado. Configure para enviar de verdade." },
      { status: 422 },
    );
  }

  await prisma.quoteRequest.update({
    where: { id },
    data: { sentViaEmail: true, status: quoteRequest.status === "pending" ? "sent" : quoteRequest.status },
  });

  return NextResponse.json({ success: true });
}
