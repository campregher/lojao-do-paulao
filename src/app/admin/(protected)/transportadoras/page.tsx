"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Link2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Carrier = {
  id: string;
  key: string;
  name: string;
  isActive: boolean;
  marginPercent: number;
};

type MelhorEnvioStatus = {
  appConfigured: boolean;
  connected: boolean;
};

async function fetchCarriers(): Promise<Carrier[]> {
  const response = await fetch("/api/admin/carriers");
  if (!response.ok) throw new Error("Erro ao carregar transportadoras");
  const data = await response.json();
  return data.carriers;
}

async function fetchMelhorEnvioStatus(): Promise<MelhorEnvioStatus> {
  const response = await fetch("/api/admin/integrations/melhor-envio/status");
  if (!response.ok) throw new Error("Erro ao carregar status");
  return response.json();
}

export default function AdminCarriersPage() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const callbackResult = searchParams.get("melhor_envio");

  const { data: carriers = [], isLoading } = useQuery({ queryKey: ["admin-carriers"], queryFn: fetchCarriers });
  const { data: melhorEnvioStatus } = useQuery({
    queryKey: ["melhor-envio-status"],
    queryFn: fetchMelhorEnvioStatus,
  });
  const [marginDrafts, setMarginDrafts] = useState<Record<string, string>>({});

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { isActive?: boolean; marginPercent?: number } }) => {
      const response = await fetch(`/api/admin/carriers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Erro ao atualizar");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-carriers"] }),
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Admin</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Transportadoras</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Ative/desative transportadoras e defina uma margem adicional sobre o valor retornado pela API.
        </p>
      </div>

      {callbackResult === "conectado" && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4" /> Melhor Envio conectado com sucesso.
        </div>
      )}
      {(callbackResult === "erro_state" || callbackResult === "erro_token") && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-4 w-4" /> Não foi possível conectar o Melhor Envio. Tente novamente.
        </div>
      )}

      <Card className="mb-6">
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-zinc-900">Conexão com o Melhor Envio</p>
              <p className="text-xs text-zinc-500">
                {!melhorEnvioStatus
                  ? "Verificando..."
                  : !melhorEnvioStatus.appConfigured
                    ? "Configure MELHOR_ENVIO_CLIENT_ID e MELHOR_ENVIO_CLIENT_SECRET no .env.local primeiro."
                    : melhorEnvioStatus.connected
                      ? "Conectado — o token é renovado automaticamente."
                      : "Ainda não conectado."}
              </p>
            </div>
          </div>
          <Button asChild disabled={!melhorEnvioStatus?.appConfigured}>
            <a href="/api/admin/integrations/melhor-envio/authorize">
              {melhorEnvioStatus?.connected ? "Reconectar" : "Conectar com Melhor Envio"}
            </a>
          </Button>
        </CardContent>
      </Card>

      {isLoading ? (
        <p className="text-sm text-zinc-600">Carregando...</p>
      ) : (
        <div className="space-y-4">
          {carriers.map((carrier) => (
            <Card key={carrier.id}>
              <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-900">{carrier.name}</p>
                    <p className="text-xs text-zinc-500">chave: {carrier.key}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-zinc-600">Margem %</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={marginDrafts[carrier.id] ?? carrier.marginPercent}
                      onChange={(e) => setMarginDrafts((prev) => ({ ...prev, [carrier.id]: e.target.value }))}
                      onBlur={(e) => {
                        const value = Number(e.target.value);
                        if (!Number.isNaN(value)) {
                          updateMutation.mutate({ id: carrier.id, data: { marginPercent: value } });
                        }
                      }}
                      className="w-20 rounded-xl border border-zinc-200 px-2 py-1.5 text-sm"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={carrier.isActive}
                      onChange={(e) => updateMutation.mutate({ id: carrier.id, data: { isActive: e.target.checked } })}
                      className="h-4 w-4 accent-brand"
                    />
                    Ativa
                  </label>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
