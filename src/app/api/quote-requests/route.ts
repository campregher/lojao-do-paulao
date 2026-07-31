import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { products } from "@/lib/data";
import { calculateCartCubage } from "@/lib/freight/cubage";
import { quoteRequestSchema } from "@/lib/validations/quote-request";
import { sendAdminQuoteRequestNotification } from "@/lib/email";
import { getBaseUrl } from "@/lib/utils";
import { generateReferenceNumber } from "@/lib/reference-number";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session?.user) {
      return NextResponse.json({ error: "É necessário estar logado para solicitar uma cotação" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = quoteRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { items, cep, street, number, complement, neighborhood, city, state } = parsed.data;

    const itemsSnapshot = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        productName: product?.name ?? "Produto",
        quantity: item.quantity,
      };
    });

    const cubage = calculateCartCubage(items);

    const destinationSummary = [`${street}, ${number}`, complement, neighborhood, `${city}/${state}`]
      .filter(Boolean)
      .join(" - ");

    const quoteRequest = await prisma.quoteRequest.create({
      data: {
        userId: session.user.id,
        quoteNumber: generateReferenceNumber("ORC"),
        items: itemsSnapshot,
        totalBoxes: cubage.totalBoxes,
        chargeableWeightKg: cubage.chargeableWeightKg,
        destinationCep: cep.replace(/\D/g, ""),
        destinationSummary,
      },
    });

    try {
      await sendAdminQuoteRequestNotification({
        quoteNumber: quoteRequest.quoteNumber,
        customerName: session.user.name ?? "",
        customerEmail: session.user.email ?? "",
        totalBoxes: cubage.totalBoxes,
        destinationSummary,
        adminUrl: `${getBaseUrl()}/admin/cotacoes/${quoteRequest.id}`,
      });
    } catch (emailError) {
      console.error("Admin quote notification error:", emailError);
    }

    return NextResponse.json({ id: quoteRequest.id }, { status: 201 });
  } catch (error) {
    console.error("Create quote request error:", error);
    return NextResponse.json({ error: "Erro ao solicitar cotação" }, { status: 500 });
  }
}
