"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowUpDown, Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/pricing";
import type { FreightQuoteOption } from "@/lib/freight/types";

export type FreightQuoteResponse =
  | { strategy: "AUTOMATIC"; options: FreightQuoteOption[]; totalBoxes: number; chargeableWeightKg: number }
  | { strategy: "MANUAL_QUOTE"; reason: string; totalBoxes: number; chargeableWeightKg: number };

async function fetchFreightQuote(
  items: { productId: number; quantity: number }[],
  cep: string,
): Promise<FreightQuoteResponse> {
  const response = await fetch("/api/freight/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items, cep }),
  });
  if (!response.ok) throw new Error("Erro ao calcular frete");
  return response.json();
}

export function optionKey(option: FreightQuoteOption) {
  return `${option.carrierKey}-${option.service}`;
}

export function FreightSelector({
  items,
  cep,
  selectedOptionKey,
  onSelectOption,
  onResult,
}: {
  items: { productId: number; quantity: number }[];
  cep: string;
  selectedOptionKey: string | null;
  onSelectOption: (option: FreightQuoteOption) => void;
  onResult: (result: FreightQuoteResponse | null) => void;
}) {
  const [sortBy, setSortBy] = useState<"price" | "eta">("price");
  const cleanCep = (cep ?? "").replace(/\D/g, "");
  const isValidCep = cleanCep.length === 8;

  const { data, isFetching, isError } = useQuery({
    queryKey: ["freight-quote", cleanCep, JSON.stringify(items)],
    queryFn: () => fetchFreightQuote(items, cleanCep),
    enabled: isValidCep && items.length > 0,
  });

  useEffect(() => {
    onResult(isValidCep ? data ?? null : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, isValidCep]);

  const sortedOptions = useMemo(() => {
    if (!data || data.strategy !== "AUTOMATIC") return [];
    return [...data.options].sort((a, b) => (sortBy === "price" ? a.price - b.price : a.etaDays - b.etaDays));
  }, [data, sortBy]);

  if (!isValidCep) {
    return <p className="text-sm text-zinc-500">Informe um CEP válido para calcular o frete.</p>;
  }

  if (isFetching) {
    return (
      <p className="flex items-center gap-2 text-sm text-zinc-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Calculando frete...
      </p>
    );
  }

  if (isError || !data) {
    return <p className="text-sm text-red-600">Não foi possível calcular o frete. Tente novamente.</p>;
  }

  if (data.strategy === "MANUAL_QUOTE") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
        <div className="text-sm text-amber-800">
          <p className="font-semibold">{data.reason}</p>
          <p className="mt-1 text-xs text-amber-700">
            Nenhuma cobrança será feita agora — você poderá solicitar um orçamento personalizado.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase text-zinc-500">Opções de frete</p>
        <button
          type="button"
          onClick={() => setSortBy((prev) => (prev === "price" ? "eta" : "price"))}
          className="flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800"
        >
          <ArrowUpDown className="h-3 w-3" /> Ordenar por {sortBy === "price" ? "prazo" : "preço"}
        </button>
      </div>

      {sortedOptions.map((option) => {
        const key = optionKey(option);
        return (
          <label
            key={key}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-zinc-200 p-4 has-[:checked]:border-brand has-[:checked]:bg-amber-50"
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="freight-option"
                className="h-4 w-4 accent-brand"
                checked={selectedOptionKey === key}
                onChange={() => onSelectOption(option)}
              />
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {option.carrierName} — {option.service}
                </p>
                <p className="text-xs text-zinc-500">
                  {option.etaDays} dia{option.etaDays > 1 ? "s" : ""} úteis
                  {option.vehicleType ? ` • ${option.vehicleType}` : ""}
                </p>
              </div>
            </div>
            <p className="font-semibold text-zinc-900">{formatCurrency(option.price)}</p>
          </label>
        );
      })}
    </div>
  );
}
