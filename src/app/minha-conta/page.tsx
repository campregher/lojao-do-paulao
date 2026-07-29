"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Settings, MapPin, CreditCard, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddressManager } from "@/components/address-manager";
import { ProfileEditor } from "@/components/profile-editor";

export const dynamic = "force-dynamic";

export default function MinhaConta() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("perfil");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-center text-zinc-600">Carregando...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Sidebar */}
        <div className="space-y-2">
          <button
            onClick={() => setActiveTab("perfil")}
            className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
              activeTab === "perfil"
                ? "bg-brand text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            }`}
          >
            <Settings className="mr-2 h-4 w-4 inline" /> Perfil
          </button>
          <button
            onClick={() => setActiveTab("enderecos")}
            className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
              activeTab === "enderecos"
                ? "bg-brand text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            }`}
          >
            <MapPin className="mr-2 h-4 w-4 inline" /> Endereços
          </button>
          <button
            onClick={() => setActiveTab("pagamento")}
            className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
              activeTab === "pagamento"
                ? "bg-brand text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            }`}
          >
            <CreditCard className="mr-2 h-4 w-4 inline" /> Pagamento
          </button>
          <button
            onClick={() => setActiveTab("pedidos")}
            className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
              activeTab === "pedidos"
                ? "bg-brand text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            }`}
          >
            <Package className="mr-2 h-4 w-4 inline" /> Pedidos
          </button>
        </div>

        {/* Content */}
        <div>
          {/* Perfil Tab */}
          {activeTab === "perfil" && (
            <Card>
              <CardHeader>
                <CardTitle>Informações Pessoais</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-brand flex items-center justify-center text-zinc-900 font-semibold text-xl">
                    {session.user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{session.user?.name}</p>
                    <p className="text-sm text-zinc-600">{session.user?.email}</p>
                  </div>
                </div>

                <ProfileEditor />
              </CardContent>
            </Card>
          )}

          {/* Endereços Tab */}
          {activeTab === "enderecos" && (
            <Card>
              <CardContent className="pt-6">
                <AddressManager />
              </CardContent>
            </Card>
          )}

          {/* Pagamento Tab */}
          {activeTab === "pagamento" && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Meios de Pagamento</CardTitle>
                  <Button size="sm">+ Adicionar Cartão</Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-600 py-8 text-center">
                  Nenhum meio de pagamento cadastrado.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Pedidos Tab */}
          {activeTab === "pedidos" && (
            <Card>
              <CardHeader>
                <CardTitle>Meus Pedidos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-600 py-8 text-center">
                  Você ainda não realizou nenhum pedido.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
