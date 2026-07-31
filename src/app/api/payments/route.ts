import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createPaymentSchema } from "@/lib/validations/checkout";
import { createPendingOrder } from "@/lib/orders";
import { getPaymentClient, isMercadoPagoConfigured } from "@/lib/mercadopago";
import { sendOrderConfirmationEmail, sendAdminOrderNotification } from "@/lib/email";
import { getBaseUrl } from "@/lib/utils";
import { calculateCartCubage } from "@/lib/freight/cubage";
import { isWholesaleQuantity } from "@/lib/freight/strategy";

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? fullName,
    lastName: parts.slice(1).join(" ") || parts[0] || fullName,
  };
}

export async function POST(request: NextRequest) {
  try {
    if (!isMercadoPagoConfigured()) {
      return NextResponse.json({ error: "Pagamento não configurado. Fale com o suporte." }, { status: 503 });
    }

    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "É necessário estar logado para finalizar o pedido" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados inválidos", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { customer, items, freight, payment } = parsed.data;

    const cubage = calculateCartCubage(items);
    if (isWholesaleQuantity(cubage.totalBoxes)) {
      return NextResponse.json(
        { error: "Pedidos a partir de 10 caixas exigem cotação personalizada. Solicite um orçamento." },
        { status: 400 },
      );
    }

    const order = await createPendingOrder({ userId: session.user.id, customer, items, freight });
    const { firstName, lastName } = splitName(customer.name);

    try {
      const result = await getPaymentClient().create({
        requestOptions: { idempotencyKey: order.id },
        body: {
          // O valor cobrado vem sempre do total calculado no servidor, nunca do que o
          // cliente mandou — evita que alguém manipule o valor pago no navegador.
          transaction_amount: order.total,
          description: `Pedido ${order.orderNumber} — Loja do Paulão`,
          payment_method_id: payment.payment_method_id,
          token: payment.token,
          issuer_id: payment.issuer_id ? Number(payment.issuer_id) : undefined,
          installments: payment.installments ?? 1,
          external_reference: order.orderNumber,
          notification_url: `${getBaseUrl()}/api/webhooks/mercadopago`,
          payer: {
            email: payment.payer.email,
            first_name: firstName,
            last_name: lastName,
            identification: payment.payer.identification,
            address: {
              zip_code: customer.cep.replace(/\D/g, ""),
              street_name: customer.street,
              street_number: customer.number,
              neighborhood: customer.neighborhood,
              city: customer.city,
              federal_unit: customer.state,
            },
          },
        },
      });

      const mpStatus = result.status ?? "pending";
      const paymentStatus = mpStatus === "approved" ? "approved" : mpStatus === "rejected" ? "rejected" : "pending";
      const qrCode = result.point_of_interaction?.transaction_data?.qr_code ?? null;
      const qrCodeBase64 = result.point_of_interaction?.transaction_data?.qr_code_base64 ?? null;
      const boletoUrl = result.transaction_details?.external_resource_url ?? null;
      const pixExpiresAt = result.date_of_expiration ? new Date(result.date_of_expiration) : null;

      const updatedOrder = await prisma.order.update({
        where: { id: order.id },
        data: {
          paymentStatus,
          status: paymentStatus === "approved" ? "confirmed" : paymentStatus === "rejected" ? "cancelled" : "pending",
          mercadoPagoId: result.id ? String(result.id) : null,
          pixQrCode: qrCode,
          pixQrCodeBase64: qrCodeBase64,
          pixExpiresAt,
          boletoUrl,
        },
      });

      if (paymentStatus !== "rejected") {
        try {
          await sendOrderConfirmationEmail(customer.email, {
            orderNumber: order.orderNumber,
            total: order.total,
            items: order.items,
            orderUrl: `${getBaseUrl()}/pedido/${order.orderNumber}`,
          });
        } catch (emailError) {
          console.error("Order confirmation email error:", emailError);
        }

        try {
          await sendAdminOrderNotification({
            orderNumber: order.orderNumber,
            customerName: customer.name,
            customerEmail: customer.email,
            total: order.total,
            paymentMethod: order.paymentMethod,
            items: order.items,
            adminUrl: `${getBaseUrl()}/pedido/${order.orderNumber}`,
          });
        } catch (emailError) {
          console.error("Admin order notification error:", emailError);
        }
      }

      if (paymentStatus === "rejected") {
        return NextResponse.json(
          {
            error: result.status_detail
              ? `Pagamento recusado (${result.status_detail}). Tente outro cartão ou método.`
              : "Pagamento recusado. Tente outro cartão ou método.",
          },
          { status: 402 },
        );
      }

      return NextResponse.json({
        orderNumber: updatedOrder.orderNumber,
        paymentStatus: updatedOrder.paymentStatus,
        pixQrCode: updatedOrder.pixQrCode,
        pixQrCodeBase64: updatedOrder.pixQrCodeBase64,
        boletoUrl: updatedOrder.boletoUrl,
      });
    } catch (paymentError) {
      console.error("Mercado Pago payment error:", paymentError);
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "rejected", status: "cancelled" },
      });
      return NextResponse.json(
        { error: "Não foi possível processar o pagamento. Tente novamente." },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("Create payment error:", error);
    return NextResponse.json({ error: "Erro ao processar o pedido" }, { status: 500 });
  }
}
