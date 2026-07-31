import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Clock, MessageCircle, Package2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando análise",
  quoted: "Cotação pronta",
  sent: "Cotação enviada",
  approved: "Aprovada",
  rejected: "Recusada",
};

export default async function QuoteRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();

  if (!session?.user) {
    redirect(`/login?callbackUrl=/cotacoes/${id}`);
  }

  const quoteRequest = await prisma.quoteRequest.findUnique({ where: { id } });

  if (!quoteRequest || (quoteRequest.userId !== session.user.id && session.user.role !== "admin")) {
    notFound();
  }

  const items = quoteRequest.items as { productId: number; productName: string; quantity: number }[];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Clock className="h-8 w-8" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">
          Cotação {quoteRequest.quoteNumber}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          {STATUS_LABEL[quoteRequest.status] ?? quoteRequest.status}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Itens do pedido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between rounded-2xl border border-zinc-200 p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Package2 className="h-5 w-5" />
                </div>
                <p className="font-semibold text-zinc-900">{item.productName}</p>
              </div>
              <p className="text-sm text-zinc-600">Qtd. {item.quantity}</p>
            </div>
          ))}

          <div className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600">
            <p>Total de caixas: {quoteRequest.totalBoxes}</p>
            <p>Destino: {quoteRequest.destinationSummary}</p>
          </div>

          {quoteRequest.adminFreightValue ? (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-700">Frete cotado</p>
              <p className="mt-2 text-2xl font-semibold text-zinc-900">
                {formatCurrency(quoteRequest.adminFreightValue)}
              </p>
              {quoteRequest.adminCarrierName && (
                <p className="text-sm text-zinc-600">Transportadora: {quoteRequest.adminCarrierName}</p>
              )}
              {quoteRequest.adminNotes && <p className="mt-2 text-sm text-zinc-600">{quoteRequest.adminNotes}</p>}
              <p className="mt-3 text-xs text-zinc-500">
                Entraremos em contato para confirmar o pagamento e finalizar o pedido.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
              Ainda estamos preparando sua cotação. Você será avisado por e-mail e WhatsApp assim que estiver pronta.
            </div>
          )}

          <Button asChild variant="outline" className="w-full">
            <Link href="/contato">
              <MessageCircle className="mr-2 h-4 w-4" /> Falar com o time comercial
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
