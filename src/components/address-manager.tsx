"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, MapPin, Pencil, Plus, Star, Trash2, Truck, Receipt, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addressSchema, type AddressFormValues } from "@/lib/validations/address";

type Address = AddressFormValues & {
  id: string;
};

async function fetchAddresses(): Promise<Address[]> {
  const response = await fetch("/api/addresses");
  if (!response.ok) throw new Error("Erro ao carregar endereços");
  const data = await response.json();
  return data.addresses;
}

const inputClass =
  "w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand";

export function AddressManager() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: fetchAddresses,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { type: "shipping", isDefault: false },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: AddressFormValues) => {
      const url = editingId ? `/api/addresses/${editingId}` : "/api/addresses";
      const method = editingId ? "PATCH" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erro ao salvar endereço");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      closeForm();
    },
    onError: (error: Error) => setFormError(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Erro ao excluir endereço");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["addresses"] }),
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (address: Address) => {
      const response = await fetch(`/api/addresses/${address.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...address, isDefault: true }),
      });
      if (!response.ok) throw new Error("Erro ao definir endereço padrão");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["addresses"] }),
  });

  const openNewForm = () => {
    setEditingId(null);
    setFormError("");
    reset({ type: "shipping", isDefault: false, cep: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "" });
    setShowForm(true);
  };

  const openEditForm = (address: Address) => {
    setEditingId(address.id);
    setFormError("");
    reset(address);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormError("");
  };

  const onSubmit = (values: AddressFormValues) => {
    setFormError("");
    saveMutation.mutate(values);
  };

  const shipping = addresses.filter((a) => a.type === "shipping" || a.type === "both");
  const billing = addresses.filter((a) => a.type === "billing" || a.type === "both");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-900">Meus Endereços</h2>
        {!showForm && (
          <Button size="sm" onClick={openNewForm}>
            <Plus className="mr-2 h-4 w-4" /> Novo Endereço
          </Button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-zinc-700">Tipo de endereço</label>
            <div className="flex flex-wrap gap-3">
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-amber-50">
                <input type="radio" value="shipping" {...register("type")} className="accent-brand" />
                <Truck className="h-4 w-4" /> Entrega
              </label>
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-amber-50">
                <input type="radio" value="billing" {...register("type")} className="accent-brand" />
                <Receipt className="h-4 w-4" /> Faturamento
              </label>
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-3 text-sm has-[:checked]:border-brand has-[:checked]:bg-amber-50">
                <input type="radio" value="both" {...register("type")} className="accent-brand" />
                <Copy className="h-4 w-4" /> Usar para os dois
              </label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">CEP</label>
              <input {...register("cep")} placeholder="00000-000" className={inputClass} />
              {errors.cep && <p className="mt-1 text-xs text-red-600">{errors.cep.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">Cidade</label>
              <input {...register("city")} placeholder="Sua cidade" className={inputClass} />
              {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">Endereço</label>
              <input {...register("street")} placeholder="Rua, Avenida" className={inputClass} />
              {errors.street && <p className="mt-1 text-xs text-red-600">{errors.street.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">Número</label>
              <input {...register("number")} placeholder="123" className={inputClass} />
              {errors.number && <p className="mt-1 text-xs text-red-600">{errors.number.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">Complemento</label>
              <input {...register("complement")} placeholder="Apto, bloco (opcional)" className={inputClass} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">Bairro</label>
              <input {...register("neighborhood")} placeholder="Seu bairro" className={inputClass} />
              {errors.neighborhood && <p className="mt-1 text-xs text-red-600">{errors.neighborhood.message}</p>}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">Estado (UF)</label>
              <input {...register("state")} placeholder="SP" maxLength={2} className={inputClass} />
              {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state.message}</p>}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input type="checkbox" {...register("isDefault")} className="h-4 w-4 accent-brand" />
            Definir como endereço padrão deste tipo
          </label>

          {formError && (
            <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {formError}
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={isSubmitting || saveMutation.isPending}>
              {saveMutation.isPending ? "Salvando..." : editingId ? "Salvar alterações" : "Adicionar endereço"}
            </Button>
            <Button type="button" variant="outline" onClick={closeForm}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="py-8 text-center text-sm text-zinc-600">Carregando endereços...</p>
      ) : addresses.length === 0 && !showForm ? (
        <p className="py-8 text-center text-sm text-zinc-600">Nenhum endereço cadastrado ainda.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <AddressGroup
            title="Entrega"
            icon={<Truck className="h-4 w-4" />}
            addresses={shipping}
            onEdit={openEditForm}
            onDelete={(id) => deleteMutation.mutate(id)}
            onSetDefault={(address) => setDefaultMutation.mutate(address)}
          />
          <AddressGroup
            title="Faturamento"
            icon={<Receipt className="h-4 w-4" />}
            addresses={billing}
            onEdit={openEditForm}
            onDelete={(id) => deleteMutation.mutate(id)}
            onSetDefault={(address) => setDefaultMutation.mutate(address)}
          />
        </div>
      )}
    </div>
  );
}

function AddressGroup({
  title,
  icon,
  addresses,
  onEdit,
  onDelete,
  onSetDefault,
}: {
  title: string;
  icon: React.ReactNode;
  addresses: Address[];
  onEdit: (address: Address) => void;
  onDelete: (id: string) => void;
  onSetDefault: (address: Address) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
        {icon} {title}
      </p>
      {addresses.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500">
          Nenhum endereço de {title.toLowerCase()} cadastrado.
        </p>
      ) : (
        addresses.map((address) => (
          <div key={address.id} className="rounded-2xl border border-zinc-200 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-700" />
                <div className="text-sm text-zinc-700">
                  <p className="font-semibold text-zinc-900">
                    {address.street}, {address.number}
                    {address.complement ? ` - ${address.complement}` : ""}
                  </p>
                  <p>{address.neighborhood}</p>
                  <p>
                    {address.city}/{address.state} — CEP {address.cep}
                  </p>
                </div>
              </div>
              <div className="flex flex-shrink-0 flex-col items-end gap-1">
                {address.isDefault && (
                  <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
                    <Star className="h-3 w-3 fill-amber-700" /> Padrão
                  </span>
                )}
                {address.type === "both" && (
                  <span className="flex items-center gap-1 whitespace-nowrap rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                    <Copy className="h-3 w-3" /> Entrega + Faturamento
                  </span>
                )}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onEdit(address)}
                className="flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                <Pencil className="h-3 w-3" /> Editar
              </button>
              {!address.isDefault && (
                <button
                  type="button"
                  onClick={() => onSetDefault(address)}
                  className="flex items-center gap-1 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  <Star className="h-3 w-3" /> Tornar padrão
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (confirm("Excluir este endereço?")) onDelete(address.id);
                }}
                className="flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" /> Excluir
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
