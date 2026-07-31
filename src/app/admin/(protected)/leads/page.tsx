"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Mail, MessageCircle, Package2, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type Lead = {
  id: string;
  name: string;
  company: string | null;
  email: string;
  phone: string;
  message: string | null;
  productName: string | null;
  status: string;
  createdAt: string;
};

const STATUS_LABEL: Record<string, string> = {
  new: "Novo",
  contacted: "Contatado",
  closed: "Encerrado",
};

const STATUS_COLOR: Record<string, string> = {
  new: "bg-amber-100 text-amber-700",
  contacted: "bg-blue-100 text-blue-700",
  closed: "bg-zinc-200 text-zinc-700",
};

const STATUS_OPTIONS = ["new", "contacted", "closed"];

async function fetchLeads(): Promise<Lead[]> {
  const response = await fetch("/api/admin/leads");
  if (!response.ok) throw new Error("Erro ao carregar leads");
  const data = await response.json();
  return data.leads;
}

export default function AdminLeadsPage() {
  const queryClient = useQueryClient();

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ["admin-leads"],
    queryFn: fetchLeads,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Erro ao atualizar status");
      return response.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-leads"] }),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Admin</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Leads de atacado</h1>
        <p className="mt-2 text-sm text-zinc-600">Contatos recebidos pela landing page de atacado.</p>
      </div>

      {isLoading ? (
        <p className="text-sm text-zinc-600">Carregando...</p>
      ) : leads.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <Users className="h-10 w-10 text-zinc-300" />
            <p className="text-sm text-zinc-600">Nenhum lead recebido ainda.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {leads.map((lead) => (
            <Card key={lead.id}>
              <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-900">{lead.name}</p>
                    {lead.company && (
                      <p className="flex items-center gap-1 text-sm text-zinc-500">
                        <Building2 className="h-3.5 w-3.5" /> {lead.company}
                      </p>
                    )}
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-zinc-500">
                      <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {lead.email}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> {lead.phone}</span>
                    </p>
                    {lead.productName && (
                      <p className="mt-1 flex items-center gap-1 text-sm text-amber-700">
                        <Package2 className="h-3.5 w-3.5" /> {lead.productName}
                      </p>
                    )}
                    {lead.message && <p className="mt-2 text-sm text-zinc-600">&quot;{lead.message}&quot;</p>}
                    <p className="mt-1 text-xs text-zinc-400">{new Date(lead.createdAt).toLocaleString("pt-BR")}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_COLOR[lead.status] ?? "bg-zinc-100 text-zinc-700"}`}>
                    {STATUS_LABEL[lead.status] ?? lead.status}
                  </span>
                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus.mutate({ id: lead.id, status: e.target.value })}
                    className="rounded-xl border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-700"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABEL[status]}
                      </option>
                    ))}
                  </select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
