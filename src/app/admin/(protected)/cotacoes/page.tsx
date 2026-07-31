"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { FileText, Mail, MessageCircle, Package2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/pricing";

type QuoteRequest = {
  id: string;
  quoteNumber: string;
  status: string;
  totalBoxes: number;
  destinationSummary: string;
  adminFreightValue: number | null;
  sentViaEmail: boolean;
  sentViaWhatsapp: boolean;
  createdAt: string;
  user: { name: string; email: string; phone: string };
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando",
  quoted: "Cotado",
  sent: "Enviado",
  approved: "Aprovado",
  rejected: "Recusado",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  quoted: "bg-blue-100 text-blue-700",
  sent: "bg-purple-100 text-purple-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

async function fetchQuoteRequests(): Promise<QuoteRequest[]> {
  const response = await fetch("/api/admin/quote-requests");
  if (!response.ok) throw new Error("Erro ao carregar cotações");
  const data = await response.json();
  return data.quoteRequests;
}

export default function AdminQuoteRequestsPage() {
  const { data: quoteRequests = [], isLoading } = useQuery({
    queryKey: ["admin-quote-requests"],
    queryFn: fetchQuoteRequests,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Admin</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Solicitações de cotação</h1>
        <p className="mt-2 text-sm text-zinc-600">Pedidos de atacado que precisam de frete personalizado.</p>
      </div>

      {isLoading ? (
        <p className="text-sm text-zinc-600">Carregando...</p>
      ) : quoteRequests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <FileText className="h-10 w-10 text-zinc-300" />
            <p className="text-sm text-zinc-600">Nenhuma solicitação de cotação ainda.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {quoteRequests.map((quote) => (
            <Link key={quote.id} href={`/admin/cotacoes/${quote.id}`}>
              <Card className="transition hover:border-brand">
                <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                      <Package2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900">
                        {quote.user.name} — {quote.totalBoxes} caixas
                      </p>
                      <p className="text-xs font-medium text-zinc-400">{quote.quoteNumber}</p>
                      <p className="text-sm text-zinc-500">{quote.destinationSummary}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {quote.sentViaEmail && <Mail className="h-4 w-4 text-zinc-400" />}
                    {quote.sentViaWhatsapp && <MessageCircle className="h-4 w-4 text-zinc-400" />}
                    {quote.adminFreightValue && (
                      <span className="text-sm font-semibold text-zinc-900">
                        {formatCurrency(quote.adminFreightValue)}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLOR[quote.status] ?? "bg-zinc-100 text-zinc-700"}`}
                    >
                      {STATUS_LABEL[quote.status] ?? quote.status}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
