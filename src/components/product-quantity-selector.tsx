"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Product } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/providers/cart-provider";
import { calculateWholesaleQuote, formatCurrency } from "@/lib/pricing";
import { FreightSelector } from "@/components/freight-selector";

export function ProductQuantitySelector({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [units, setUnits] = useState(1);
  const [cep, setCep] = useState("");
  const [added, setAdded] = useState(false);
  const quote = useMemo(() => calculateWholesaleQuote(product.promotionalPrice ?? product.price, units), [product, units]);

  const buildCartItem = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    sku: product.sku,
    image: product.images[0],
    basePrice: product.promotionalPrice ?? product.price,
    unitPrice: quote.finalPrice,
    quantity: units,
  });

  const handleAddToCart = () => {
    addItem(buildCartItem());
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addItem(buildCartItem());
    router.push("/carrinho");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-600">Preço por unidade</p>
            <p className="text-3xl font-semibold text-zinc-900">{formatCurrency(quote.finalPrice)}</p>
            {product.promotionalPrice && (
              <p className="mt-1 text-sm text-zinc-500 line-through">{formatCurrency(product.price)}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-sm text-zinc-600">Faixa</p>
            <p className="text-2xl font-semibold text-amber-800">{quote.tierLabel}</p>
            <p className="text-sm text-amber-700">{quote.discountPercent}% OFF</p>
          </div>
        </div>

        <p className="text-xs text-zinc-500">SKU {product.sku} • {product.stock} disponíveis</p>

        <div className="mt-4 grid gap-3 grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-700">Quantidade</label>
            <input
              type="number"
              min="1"
              max={product.stock}
              className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold"
              value={units}
              onChange={(event) => {
                const value = Math.max(1, Math.min(product.stock, Number(event.target.value) || 1));
                setUnits(value);
              }}
              placeholder="1"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700">Economia</label>
            <div className="mt-2 rounded-2xl bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-800 text-center">
              {formatCurrency(quote.savings)}
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-3 grid-cols-2">
          <Button size="sm" onClick={handleBuyNow}>
            Comprar
          </Button>
          <Button variant="outline" size="sm" onClick={handleAddToCart}>
            {added ? <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" /> : null}
            {added ? "Adicionado" : "Carrinho"}
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <label className="block text-xs font-semibold text-zinc-700 uppercase">Calcular frete</label>
        <input
          type="text"
          placeholder="00000-000"
          value={cep}
          onChange={(e) => setCep(e.target.value)}
          className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
        />
      </div>

      {cep.replace(/\D/g, "").length === 8 && (
        <div className="rounded-2xl border border-zinc-200 p-4">
          <FreightSelector
            items={[{ productId: product.id, quantity: units }]}
            cep={cep}
            selectedOptionKey={null}
            onSelectOption={() => {}}
            onResult={() => {}}
          />
        </div>
      )}
    </div>
  );
}
