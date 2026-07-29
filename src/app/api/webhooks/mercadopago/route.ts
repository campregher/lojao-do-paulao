import { NextRequest, NextResponse } from "next/server";
import { WebhookSignatureValidator, InvalidWebhookSignatureError } from "mercadopago";
import { prisma } from "@/lib/prisma";
import { getPaymentClient, isMercadoPagoConfigured } from "@/lib/mercadopago";

// O Mercado Pago chama essa URL sempre que o status de um pagamento muda —
// crucial pro PIX/boleto, que nascem "pending" e só viram "approved" depois
// que o cliente efetivamente paga (o /api/payments original não sabe disso).
export async function POST(request: NextRequest) {
  if (!isMercadoPagoConfigured()) {
    return NextResponse.json({ error: "not configured" }, { status: 503 });
  }

  const url = new URL(request.url);
  const dataIdFromQuery = url.searchParams.get("data.id");
  const type = url.searchParams.get("type");

  let body: { data?: { id?: string }; type?: string } = {};
  try {
    body = await request.json();
  } catch {
    // notificações de teste do MP às vezes vêm sem corpo — segue só com a query string.
  }

  const paymentId = dataIdFromQuery ?? body.data?.id;
  const eventType = type ?? body.type;

  if (eventType !== "payment" || !paymentId) {
    // Outros tipos de evento (merchant_order, etc.) não são usados aqui.
    return NextResponse.json({ received: true });
  }

  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (webhookSecret) {
    try {
      WebhookSignatureValidator.validate({
        xSignature: request.headers.get("x-signature"),
        xRequestId: request.headers.get("x-request-id"),
        dataId: paymentId,
        secret: webhookSecret,
        toleranceSeconds: 300,
      });
    } catch (error) {
      if (error instanceof InvalidWebhookSignatureError) {
        console.error("Assinatura do webhook Mercado Pago inválida:", error.reason);
        return NextResponse.json({ error: "invalid signature" }, { status: 401 });
      }
      throw error;
    }
  }

  try {
    const payment = await getPaymentClient().get({ id: paymentId });

    const order = payment.external_reference
      ? await prisma.order.findUnique({ where: { orderNumber: payment.external_reference } })
      : await prisma.order.findFirst({ where: { mercadoPagoId: String(payment.id) } });

    if (!order) {
      console.warn(`[webhook] Pedido não encontrado para pagamento ${paymentId}`);
      return NextResponse.json({ received: true });
    }

    const paymentStatus =
      payment.status === "approved" ? "approved" : payment.status === "rejected" ? "rejected" : "pending";

    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus,
        status: paymentStatus === "approved" ? "confirmed" : paymentStatus === "rejected" ? "cancelled" : order.status,
        mercadoPagoId: String(payment.id),
      },
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Erro ao processar webhook do Mercado Pago:", error);
    return NextResponse.json({ error: "processing error" }, { status: 500 });
  }
}
