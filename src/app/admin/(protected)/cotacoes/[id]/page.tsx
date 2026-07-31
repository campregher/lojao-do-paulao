"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, MessageCircle, Package2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/pricing";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando",
  quoted: "Cotado",
  sent: "Enviado",
  approved: "Aprovado",
  rejected: "Recusado",
};

type QuoteRequestDetail = {
  id: string;
  quoteNumber: string;
  status: string;
  totalBoxes: number;
  chargeableWeightKg: number;
  destinationCep: string;
  destinationSummary: string;
  adminFreightValue: number | null;
  adminCarrierName: string | null;
  adminNotes: string | null;
  sentViaEmail: boolean;
  sentViaWhatsapp: boolean;
  items: { productId: number; productName: string; quantity: number }[];
  user: { name: string; email: string; phone: string };
};

const inputClass =
  "w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand";

async function fetchQuoteRequest(id: string): Promise<QuoteRequestDetail> {
  const response = await fetch(`/api/admin/quote-requests/${id}`);
  if (!response.ok) throw new Error("Erro ao carregar cotação");
  const data = await response.json();
  return data.quoteRequest;
}

export default function AdminQuoteRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [freightValue, setFreightValue] = useState("");
  const [carrierName, setCarrierName] = useState("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const { data: quote, isLoading } = useQuery({
    queryKey: ["admin-quote-request", id],
    queryFn: () => fetchQuoteRequest(id),
  });

  useEffect(() => {
    // Sincroniza os campos editáveis com os dados vindos da query assim que chegam.
    if (quote) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- popula o form a partir de dados assíncronos
      setFreightValue(quote.adminFreightValue ? String(quote.adminFreightValue) : "");
      setCarrierName(quote.adminCarrierName ?? "");
      setNotes(quote.adminNotes ?? "");
    }
  }, [quote]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-quote-request", id] });

  const saveMutation = useMutation({
    mutationFn: async (data: { adminFreightValue: number; adminCarrierName: string; adminNotes?: string }) => {
      const response = await fetch(`/api/admin/quote-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, status: "quoted" }),
      });
      if (!response.ok) throw new Error("Erro ao salvar cotação");
      return response.json();
    },
    onSuccess: () => {
      setFeedback({ type: "success", message: "Cotação salva." });
      invalidate();
    },
    onError: (error: Error) => setFeedback({ type: "error", message: error.message }),
  });

  const approveMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/admin/quote-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      });
      if (!response.ok) throw new Error("Erro ao aprovar cotação");
      return response.json();
    },
    onSuccess: () => {
      setFeedback({ type: "success", message: "Cotação aprovada." });
      invalidate();
    },
  });

  const sendEmailMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/admin/quote-requests/${id}/send-email`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erro ao enviar e-mail");
      return data;
    },
    onSuccess: () => {
      setFeedback({ type: "success", message: "E-mail enviado ao cliente." });
      invalidate();
    },
    onError: (error: Error) => setFeedback({ type: "error", message: error.message }),
  });

  const markWhatsappSentMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/admin/quote-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentViaWhatsapp: true }),
      });
      if (!response.ok) throw new Error("Erro ao atualizar status");
    },
    onSuccess: invalidate,
  });

  const handleSave = () => {
    setFeedback(null);
    const value = Number(freightValue.replace(",", "."));
    if (!value || value <= 0) {
      setFeedback({ type: "error", message: "Informe um valor de frete válido." });
      return;
    }
    if (!carrierName.trim()) {
      setFeedback({ type: "error", message: "Informe a transportadora." });
      return;
    }
    saveMutation.mutate({ adminFreightValue: value, adminCarrierName: carrierName.trim(), adminNotes: notes });
  };

  const handleWhatsApp = () => {
    if (!quote) return;
    const message = quote.adminFreightValue
      ? `Olá ${quote.user.name}! Sua cotação de frete para ${quote.totalBoxes} caixas ficou em ${formatCurrency(quote.adminFreightValue)} via ${quote.adminCarrierName}. Podemos confirmar o pedido?`
      : `Olá ${quote.user.name}! Estamos preparando a cotação de frete para o seu pedido de ${quote.totalBoxes} caixas.`;
    window.open(buildWhatsAppLink(quote.user.phone, message), "_blank");
    markWhatsappSentMutation.mutate();
  };

  if (isLoading || !quote) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-zinc-600">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <Link href="/admin/cotacoes" className="mb-6 flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-800">
        <ArrowLeft className="h-4 w-4" /> Voltar para cotações
      </Link>

      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Cotação {quote.quoteNumber}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{quote.user.name}</h1>
        <p className="text-sm text-zinc-600">
          {quote.user.email} • {quote.user.phone}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Itens</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {quote.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between rounded-2xl border border-zinc-200 p-3">
                  <div className="flex items-center gap-2">
                    <Package2 className="h-4 w-4 text-amber-700" />
                    <p className="text-sm font-medium text-zinc-900">{item.productName}</p>
                  </div>
                  <p className="text-sm text-zinc-600">Qtd. {item.quantity}</p>
                </div>
              ))}
              <div className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600">
                <p>Total de caixas: {quote.totalBoxes}</p>
                <p>Peso taxável: {quote.chargeableWeightKg} kg</p>
                <p>Destino: {quote.destinationSummary}</p>
                <p>CEP: {quote.destinationCep}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Definir cotação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700">Valor do frete (R$)</label>
                <input
                  value={freightValue}
                  onChange={(e) => setFreightValue(e.target.value)}
                  placeholder="0,00"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700">Transportadora</label>
                <input
                  value={carrierName}
                  onChange={(e) => setCarrierName(e.target.value)}
                  placeholder="Ex: Braspress"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700">Observações (opcional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className={inputClass}
                />
              </div>

              {feedback && (
                <div
                  className={`flex items-center gap-2 rounded-2xl border p-3 text-sm ${
                    feedback.type === "success"
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {feedback.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  {feedback.message}
                </div>
              )}

              <Button className="w-full" onClick={handleSave} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Salvando..." : "Salvar cotação"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-zinc-600">
                Status atual:{" "}
                <span className="font-semibold text-zinc-900">{STATUS_LABEL[quote.status] ?? quote.status}</span>
              </p>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => approveMutation.mutate()}
                disabled={approveMutation.isPending || !quote.adminFreightValue}
              >
                Aprovar cotação
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Enviar ao cliente</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full"
                variant="outline"
                onClick={() => sendEmailMutation.mutate()}
                disabled={sendEmailMutation.isPending || !quote.adminFreightValue}
              >
                <Mail className="mr-2 h-4 w-4" />
                {quote.sentViaEmail ? "Reenviar por e-mail" : "Enviar por e-mail"}
              </Button>
              <Button className="w-full" variant="outline" onClick={handleWhatsApp}>
                <MessageCircle className="mr-2 h-4 w-4" />
                {quote.sentViaWhatsapp ? "Reenviar por WhatsApp" : "Enviar por WhatsApp"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
