"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Truck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type VehicleRule = {
  id: string;
  minQuantity: number;
  maxQuantity: number | null;
  vehicleType: string;
  label: string;
  isActive: boolean;
  sortOrder: number;
};

async function fetchVehicleRules(): Promise<VehicleRule[]> {
  const response = await fetch("/api/admin/vehicle-rules");
  if (!response.ok) throw new Error("Erro ao carregar regras");
  const data = await response.json();
  return data.vehicleRules;
}

const inputClass = "w-20 rounded-xl border border-zinc-200 px-2 py-1.5 text-sm";

export default function AdminVehicleRulesPage() {
  const queryClient = useQueryClient();
  const { data: rules = [], isLoading } = useQuery({ queryKey: ["admin-vehicle-rules"], queryFn: fetchVehicleRules });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Pick<VehicleRule, "minQuantity" | "maxQuantity" | "label" | "isActive">>;
    }) => {
      const response = await fetch(`/api/admin/vehicle-rules/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Erro ao atualizar");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-vehicle-rules"] }),
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Admin</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Regras de veículo por quantidade</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Define qual veículo o sistema sugere (e usa na cotação Lalamove) conforme o total de caixas do pedido.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-zinc-600">Carregando...</p>
      ) : (
        <div className="space-y-4">
          {rules.map((rule) => (
            <Card key={rule.id}>
              <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <Truck className="h-5 w-5" />
                  </div>
                  <input
                    defaultValue={rule.label}
                    onBlur={(e) => {
                      if (e.target.value !== rule.label) {
                        updateMutation.mutate({ id: rule.id, data: { label: e.target.value } });
                      }
                    }}
                    className="w-36 rounded-xl border border-zinc-200 px-2 py-1.5 text-sm font-semibold"
                  />
                </div>

                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <span>de</span>
                  <input
                    type="number"
                    min="1"
                    defaultValue={rule.minQuantity}
                    onBlur={(e) => {
                      const value = Number(e.target.value);
                      if (value && value !== rule.minQuantity) {
                        updateMutation.mutate({ id: rule.id, data: { minQuantity: value } });
                      }
                    }}
                    className={inputClass}
                  />
                  <span>até</span>
                  <input
                    type="number"
                    min="1"
                    placeholder="∞"
                    defaultValue={rule.maxQuantity ?? ""}
                    onBlur={(e) => {
                      const raw = e.target.value.trim();
                      const value = raw === "" ? null : Number(raw);
                      if (value !== rule.maxQuantity) {
                        updateMutation.mutate({ id: rule.id, data: { maxQuantity: value } });
                      }
                    }}
                    className={inputClass}
                  />
                  <span>caixas</span>
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={rule.isActive}
                    onChange={(e) => updateMutation.mutate({ id: rule.id, data: { isActive: e.target.checked } })}
                    className="h-4 w-4 accent-brand"
                  />
                  Ativa
                </label>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
