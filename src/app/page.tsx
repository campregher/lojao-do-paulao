import Link from "next/link";
import { ArrowRight, BadgePercent, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { products } from "@/lib/data";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { CONTACT_WHATSAPP } from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WholesaleLeadForm } from "@/components/wholesale-lead-form";

const whatsappLink = buildWhatsAppLink(
  CONTACT_WHATSAPP,
  "Olá! Tenho interesse em caixas plásticas para atacado.",
);

export default function Home() {
  return (
    <div>
      <section
        className="relative overflow-hidden bg-zinc-950 bg-cover bg-center"
        style={{ backgroundImage: "url('/banner-desktop.png')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-brand">
              Loja do Paulão — Atacado
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Caixas plásticas hortifruti para o seu negócio, sob consulta
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-200">
              Fornecimento em atacado para mercados, distribuidoras, CEASA e restaurantes. Preço e condições
              negociados direto com nosso time — fale com a gente por WhatsApp ou e-mail.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href={whatsappLink} target="_blank">
                  <MessageCircle className="mr-2 h-5 w-5" /> Falar no WhatsApp
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                asChild
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                <Link href="#orcamento">
                  Solicitar orçamento <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-3 px-4 py-8 sm:grid-cols-4 sm:px-6 lg:px-8">
          {["Mercados", "Distribuidoras", "CEASA", "Restaurantes"].map((segment) => (
            <div key={segment} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-center">
              <p className="font-semibold text-zinc-900">{segment}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-r from-[#FFD700] via-[#FFC700] to-[#FFB700] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="text-center md:text-left">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#232323]">Atacado sob consulta</p>
              <h2 className="mt-2 text-3xl font-semibold text-[#232323] md:text-4xl">
                Condições especiais para compras em volume
              </h2>
              <p className="mt-3 text-lg text-[#333]">Preço, frete e forma de pagamento negociados direto com você</p>
            </div>
            <Button size="lg" asChild className="whitespace-nowrap bg-[#232323] text-white hover:bg-black">
              <Link href="#orcamento">Solicitar orçamento</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 rounded-[2rem] border border-zinc-200 bg-zinc-950 p-8 text-white md:grid-cols-3">
          {[
            { title: "Entrega para todo Brasil", icon: Truck },
            { title: "Atendimento comercial direto", icon: ShieldCheck },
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
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">Produtos</p>
          <h2 className="text-3xl font-semibold tracking-tight">Nossas soluções em caixas plásticas</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <Link key={product.id} href={`/produtos/${product.slug}`} className="block">
              <Card className="overflow-hidden transition hover:border-brand hover:shadow-md">
                <div className="h-48 bg-zinc-100">
                  <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                </div>
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button size="sm" className="w-full">
                    Pedir orçamento <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section id="orcamento" className="border-t border-zinc-200 bg-zinc-50 py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">Fale com a gente</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Solicite seu orçamento de atacado</h2>
            <p className="mt-3 text-zinc-600">
              Preencha o formulário ou chame direto no WhatsApp — respondemos rapidinho.
            </p>
          </div>
          <Card>
            <CardContent className="pt-6">
              <WholesaleLeadForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
