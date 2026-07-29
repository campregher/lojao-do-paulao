import Link from "next/link";
import { ArrowRight, BadgePercent, ShieldCheck, Truck } from "lucide-react";
import { featuredProducts } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div>
      {/* Mobile: banner já vem pronto com título e CTA embutidos na imagem */}
      <section className="sm:hidden">
        <Link href="/produtos" className="block">
          <img
            src="/banner-mobile.png"
            alt="Loja do Paulão — soluções em logística e transporte. Caixas de plástico duráveis, a solução ideal para sua logística."
            className="h-auto w-full"
          />
        </Link>
        <h1 className="sr-only">Caixas plásticas hortifruti de alta resistência</h1>
      </section>

      {/* Desktop/tablet: banner como plano de fundo com o texto real sobreposto */}
      <section
        className="relative hidden overflow-hidden bg-zinc-950 bg-cover bg-center sm:block"
        style={{ backgroundImage: "url('/banner-desktop.png')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-brand">Loja do Paulão</p>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Caixas plásticas hortifruti de alta resistência
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-200">
              Soluções modernas para supermercados, mercados, padarias, açougues, restaurantes, CEASA e atacado.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/produtos">Comprar agora <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                <Link href="/atacado">Solicitar orçamento</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { label: "Consumidor", value: "Final" },
            { label: "Mercado", value: "Comercial" },
            { label: "Atacado", value: "Maior volume" },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-center">
              <p className="text-sm text-zinc-500">{item.label}</p>
              <p className="font-semibold text-zinc-900">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-r from-[#FFD700] via-[#FFC700] to-[#FFB700] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="text-center md:text-left">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#232323]">Oferta especial</p>
              <h2 className="mt-2 text-3xl font-semibold text-[#232323] md:text-4xl">Até 18% de desconto em compras acima de 100 unidades</h2>
              <p className="mt-3 text-lg text-[#333]">Frete grátis para pedidos acima de R$ 500</p>
            </div>
            <button className="whitespace-nowrap rounded-full bg-[#232323] px-8 py-3 font-semibold text-white transition hover:bg-black">
              Ver atacado
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 rounded-[2rem] border border-zinc-200 bg-zinc-950 p-8 text-white md:grid-cols-3">
          {[
            { title: "Entrega para todo Brasil", icon: Truck },
            { title: "Pagamento Seguro", icon: ShieldCheck },
            { title: "Produto Premium", icon: BadgePercent },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="rounded-full bg-brand p-3 text-zinc-900"><item.icon className="h-5 w-5" /></div>
              <p className="text-lg font-medium">{item.title}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">Produtos</p>
            <h2 className="text-3xl font-semibold tracking-tight">Principais soluções</h2>
          </div>
          <Button asChild variant="ghost">
            <Link href="/produtos">Ver todos <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredProducts.map((product) => (
            <Link key={product.id} href={`/produtos/${product.slug}`} className="block">
              <Card className="overflow-hidden transition hover:border-brand hover:shadow-md">
                <div className="h-48 bg-zinc-100">
                  <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                </div>
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-zinc-600">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xl font-semibold">R$ {product.promotionalPrice ?? product.price}</p>
                      <p className="text-sm text-zinc-500">SKU {product.sku}</p>
                    </div>
                    <Button size="sm">Comprar</Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
