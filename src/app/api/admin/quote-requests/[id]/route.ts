import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { adminQuoteUpdateSchema } from "@/lib/validations/quote-request";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  const { id } = await params;
  const quoteRequest = await prisma.quoteRequest.findUnique({
    where: { id },
    include: { user: { select: { name: true, email: true, phone: true } } },
  });

  if (!quoteRequest) {
    return NextResponse.json({ error: "Cotação não encontrada" }, { status: 404 });
  }

  return NextResponse.json({ quoteRequest });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Acesso restrito" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = adminQuoteUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos", details: parsed.error.flatten() }, { status: 400 });
  }

  const quoteRequest = await prisma.quoteRequest.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ quoteRequest });
}
