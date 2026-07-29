import Link from "next/link";
import { ArrowRight, Package2 } from "lucide-react";
import { products } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Produtos | Loja do Paulão",
  description: "Conheça as caixas plásticas hortifruti Loja do Paulão para consumo, comércio e atacado.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const filteredProducts = query
    ? products.filter((product) => {
        const haystack = [product.name, product.description, product.category, product.brand, ...product.keywords]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query.toLowerCase());
      })
    : products;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Catálogo</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {query ? `Resultados para "${query}"` : "Produtos Loja do Paulão"}
          </h1>
          {query && (
            <p className="mt-2 text-sm text-zinc-600">
              {filteredProducts.length} produto{filteredProducts.length === 1 ? "" : "s"} encontrado
              {filteredProducts.length === 1 ? "" : "s"} •{" "}
              <Link href="/produtos" className="font-semibold text-amber-700 hover:text-amber-800">
                Limpar busca
              </Link>
            </p>
          )}
        </div>
        <Button asChild>
          <Link href="/atacado">Ver atacado <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </div>

      {filteredProducts.length === 0 && (
        <p className="rounded-2xl border border-dashed border-zinc-200 p-8 text-center text-sm text-zinc-500">
          Nenhum produto encontrado para &quot;{query}&quot;.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredProducts.map((product) => (
          <Link key={product.id} href={`/produtos/${product.slug}`} className="block">
            <Card className="overflow-hidden transition hover:border-brand hover:shadow-md">
              <div className="h-48 bg-zinc-100">
                <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
              </div>
              <CardHeader>
                <CardTitle>{product.name}</CardTitle>
                <p className="mt-2 text-sm text-zinc-600">{product.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-500">SKU {product.sku}</p>
                    <p className="text-xl font-semibold text-zinc-900">R$ {product.promotionalPrice ?? product.price}</p>
                  </div>
                  <div className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                    {product.stock} em estoque
                  </div>
                </div>
                <Button className="w-full">
                  <Package2 className="mr-2 h-4 w-4" />
                  Ver produto
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
