import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, Clock, Package2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/pricing";
import { PaymentPendingPanel } from "@/components/payment-pending-panel";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const session = await getSession();

  if (!session?.user) {
    redirect(`/login?callbackUrl=/pedido/${orderNumber}`);
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  const userId = session.user.id;
  const userRole = session.user.role;

  if (!order || (order.userId !== userId && userRole !== "admin")) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
            order.paymentStatus === "approved"
              ? "bg-green-100 text-green-600"
              : order.paymentStatus === "rejected"
                ? "bg-red-100 text-red-600"
                : "bg-amber-100 text-amber-700"
          }`}
        >
          {order.paymentStatus === "approved" ? (
            <CheckCircle2 className="h-8 w-8" />
          ) : order.paymentStatus === "rejected" ? (
            <XCircle className="h-8 w-8" />
          ) : (
            <Clock className="h-8 w-8" />
          )}
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          {order.paymentStatus === "approved"
            ? "Pagamento aprovado"
            : order.paymentStatus === "rejected"
              ? "Pagamento recusado"
              : "Aguardando pagamento"}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Pedido {order.orderNumber}</h1>
        <p className="mt-2 text-zinc-600">
          {order.paymentStatus === "approved"
            ? "Você receberá atualizações do envio por e-mail."
            : order.paymentStatus === "rejected"
              ? "Não conseguimos confirmar o pagamento deste pedido."
              : "Finalize o pagamento abaixo para confirmarmos seu pedido."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Itens do pedido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-zinc-200 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Package2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-zinc-900">{item.productName}</p>
                  <p className="text-sm text-zinc-500">
                    SKU {item.productSku} • Qtd. {item.quantity}
                  </p>
                </div>
              </div>
              <p className="font-semibold text-zinc-900">{formatCurrency(item.totalPrice)}</p>
            </div>
          ))}

          <div className="space-y-2 border-t border-zinc-200 pt-4">
            <div className="flex items-center justify-between text-sm text-zinc-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-zinc-600">
              <span>Frete</span>
              <span>{order.freight > 0 ? formatCurrency(order.freight) : "A confirmar"}</span>
            </div>
            <div className="flex items-center justify-between text-lg font-semibold text-zinc-900">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>

          {order.paymentStatus === "pending" && (
            <PaymentPendingPanel
              orderNumber={order.orderNumber}
              paymentMethod={order.paymentMethod}
              pixQrCode={order.pixQrCode}
              pixQrCodeBase64={order.pixQrCodeBase64}
              boletoUrl={order.boletoUrl}
            />
          )}

          <Button asChild className="w-full">
            <Link href="/produtos">Continuar comprando</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
