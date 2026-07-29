import { BarChart3, Box, CreditCard, ShoppingBag, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Admin</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Dashboard Loja do Paulão</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: CreditCard, title: "Faturamento", value: "R$ 128.450" },
          { icon: ShoppingBag, title: "Pedidos", value: "342" },
          { icon: Users, title: "Clientes", value: "89" },
          { icon: Box, title: "Produtos", value: "6" },
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <item.icon className="h-5 w-5 text-amber-700" />
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-zinc-900">{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 rounded-3xl border border-zinc-200 bg-zinc-50 p-8">
        <div className="flex items-center gap-2 text-lg font-semibold text-zinc-900"><BarChart3 className="h-5 w-5 text-amber-700" /> Relatórios e gráficos</div>
        <p className="mt-3 text-sm text-zinc-600">Pedidos do dia, produtos mais vendidos, faturamento, estoque e clientes cadastrados em um painel pronto para expansão.</p>
      </div>
    </div>
  );
}
