"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, QrCode, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PaymentPendingPanel({
  orderNumber,
  paymentMethod,
  pixQrCode,
  pixQrCodeBase64,
  boletoUrl,
}: {
  orderNumber: string;
  paymentMethod: string;
  pixQrCode: string | null;
  pixQrCodeBase64: string | null;
  boletoUrl: string | null;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  // Enquanto o pagamento não é confirmado, o Mercado Pago avisa a gente via webhook —
  // aqui só ficamos de olho pra atualizar a tela assim que o status mudar.
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/orders/${orderNumber}/status`);
        if (!response.ok) return;
        const data = await response.json();
        if (data.paymentStatus !== "pending") {
          router.refresh();
        }
      } catch {
        // ignora falhas de rede pontuais — tenta de novo no próximo intervalo
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [orderNumber, router]);

  const copyPixCode = async () => {
    if (!pixQrCode) return;
    await navigator.clipboard.writeText(pixQrCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (paymentMethod === "pix" && pixQrCodeBase64) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-800">
          <QrCode className="h-4 w-4" /> Pague com PIX
        </p>
        <p className="mt-2 text-sm text-zinc-700">
          Escaneie o QR code no app do seu banco ou copie o código abaixo. A confirmação é automática.
        </p>
        <img
          src={`data:image/png;base64,${pixQrCodeBase64}`}
          alt="QR code PIX"
          className="mx-auto mt-4 h-48 w-48 rounded-xl border border-zinc-200 bg-white p-2"
        />
        {pixQrCode && (
          <Button type="button" variant="outline" className="mt-4 w-full" onClick={copyPixCode}>
            {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
            {copied ? "Código copiado!" : "Copiar código PIX"}
          </Button>
        )}
      </div>
    );
  }

  if (paymentMethod === "boleto" && boletoUrl) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-amber-800">
          <FileText className="h-4 w-4" /> Pague com boleto
        </p>
        <p className="mt-2 text-sm text-zinc-700">
          A confirmação pode levar até 3 dias úteis após o pagamento.
        </p>
        <Button asChild variant="outline" className="mt-4 w-full">
          <a href={boletoUrl} target="_blank" rel="noreferrer">
            Ver boleto
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600">
      Aguardando confirmação do pagamento pelo Mercado Pago.
    </div>
  );
}
