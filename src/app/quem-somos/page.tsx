import { Boxes, ShieldCheck, Truck, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Quem Somos | Loja do Paulão",
  description: "Conheça a Loja do Paulão, uma marca brasileira dedicada a caixas plásticas hortifruti de alta resistência.",
};

export default function QuemSomosPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Quem Somos</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Solidez, resistência e confiança</h1>
        <p className="mt-4 text-lg text-zinc-600">A Loja do Paulão nasceu para oferecer caixas plásticas de alta performance para o mercado de hortifruti, supermercados, restaurantes, padarias e atacado.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Boxes, title: "Produto premium", text: "Materiais resistentes e acabamento profissional." },
          { icon: Truck, title: "Entrega para todo Brasil", text: "Logística pensada para operação ágil e segura." },
          { icon: ShieldCheck, title: "Pagamento seguro", text: "Integração com Mercado Pago e controle de pedidos." },
          { icon: Sparkles, title: "Atendimento completo", text: "Cobertura para consumidor final, empresas e atacado." },
        ].map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <item.icon className="h-5 w-5 text-amber-700" />
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-zinc-600">{item.text}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
