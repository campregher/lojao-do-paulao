import Link from "next/link";
import { ArrowRight, BadgePercent, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Atacado | Loja do Paulão",
  description: "Soluções especiais para compras acima de 10 unidades com preços promocionais.",
};

export default function AtacadoPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Atacado</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Compra acima de 10 unidades</h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-600">Tabela progressiva de preços para mercados, distribuidores, CEASA, restaurantes e empresas.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/contato">Solicitar orçamento <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="https://wa.me/5511999999999" target="_blank">Enviar para WhatsApp <MessageCircle className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Tabela progressiva</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-zinc-700">
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>10+</span><span>Preço especial</span></div>
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>20+</span><span>Desconto progressivo</span></div>
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>50+</span><span>Melhor condição</span></div>
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>100+</span><span>Atendimento exclusivo</span></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
