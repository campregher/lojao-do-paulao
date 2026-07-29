import { CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import { notFound } from "next/navigation";
import { BOX_SPEC, getEmbeddableVideoUrl, getProductVolumeLiters, getProductWeightKg, products } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductQuantitySelector } from "@/components/product-quantity-selector";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    return {
      title: "Produto não encontrado | Loja do Paulão",
    };
  }

  return {
    title: `${product.seoTitle} | Loja do Paulão`,
    description: product.seoDescription,
    keywords: product.keywords.join(", "),
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const embeddableVideoUrl = product.video ? getEmbeddableVideoUrl(product.video) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100">
            <img src={product.images[0]} alt={product.name} className="h-[500px] w-full object-cover" />
          </div>
          <div className="grid gap-3 grid-cols-2">
            {product.images.map((image, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
                <img src={image} alt={`${product.name} ${index + 1}`} className="h-32 w-full object-cover" />
              </div>
            ))}
          </div>

          {product.video && embeddableVideoUrl && (
            <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-950">
              <div className="aspect-video">
                <iframe
                  src={embeddableVideoUrl}
                  title={`Vídeo — ${product.name}`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">{product.category}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{product.name}</h1>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6">
            <p className="text-base leading-relaxed text-zinc-700">{product.description}</p>
          </div>

          <ProductQuantitySelector product={product} />

          <div className="grid gap-3 grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Peso total</CardTitle>
              </CardHeader>
              <CardContent className="text-sm font-semibold text-zinc-900">{getProductWeightKg(product)} kg</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Volume total</CardTitle>
              </CardHeader>
              <CardContent className="text-sm font-semibold text-zinc-900">{getProductVolumeLiters(product)} L</CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Dimensões (por caixa)</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-zinc-600">
                <p>A: {BOX_SPEC.heightCm} cm</p>
                <p>L: {BOX_SPEC.widthCm} cm</p>
                <p>C: {BOX_SPEC.lengthCm} cm</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Marca</CardTitle>
              </CardHeader>
              <CardContent className="text-sm font-semibold text-zinc-900">{product.brand}</CardContent>
            </Card>
          </div>

          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-800">Compre em Atacado</p>
            <p className="mt-2 text-xs text-zinc-700">A partir de 10 unidades com descontos progressivos automáticos.</p>
            <div className="mt-3 grid gap-2 text-xs text-amber-800">
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Frete para todo o Brasil</div>
              <div className="flex items-center gap-2"><Truck className="h-4 w-4" /> Cálculo automático</div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Mercado Pago seguro</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Avaliações</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-zinc-600">Clientes destacam resistência, durabilidade e acabamento premium.</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Perguntas</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-zinc-600">Ideal para mercados, padarias, restaurantes, açougues e atacado.</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Produtos relacionados</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-zinc-600">Explore kits econômicos e soluções para grande escala.</CardContent>
        </Card>
      </div>
    </div>
  );
}
