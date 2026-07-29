"use client";

import Link from "next/link";
import { ArrowRight, CreditCard, Minus, Package2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCart } from "@/components/providers/cart-provider";
import { calculateWholesaleQuote, formatCurrency } from "@/lib/pricing";

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCart();

  const handleQuantityChange = (productId: number, basePrice: number, quantity: number) => {
    const quote = calculateWholesaleQuote(basePrice, quantity);
    updateQuantity(productId, quantity, quote.finalPrice);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Carrinho</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Seu pedido</h1>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
            <Package2 className="h-10 w-10 text-zinc-300" />
            <p className="text-zinc-600">Seu carrinho está vazio.</p>
            <Button asChild>
              <Link href="/produtos">
                Ver produtos <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <CardHeader>
              <CardTitle>Itens do pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col gap-4 rounded-2xl border border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 overflow-hidden rounded-xl bg-zinc-100">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900">{item.name}</p>
                      <p className="text-xs text-zinc-500">SKU {item.sku}</p>
                      <p className="text-sm text-zinc-600">{formatCurrency(item.unitPrice)} / un.</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-full border border-zinc-200">
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-amber-700"
                        onClick={() => handleQuantityChange(item.productId, item.basePrice, item.quantity - 1)}
                        aria-label="Diminuir quantidade"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-amber-700"
                        onClick={() => handleQuantityChange(item.productId, item.basePrice, item.quantity + 1)}
                        aria-label="Aumentar quantidade"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="w-24 text-right font-semibold text-zinc-900">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-zinc-400 hover:text-red-600"
                      aria-label="Remover item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm text-zinc-600">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-zinc-600">
                <span>Frete</span>
                <span>Calculado no checkout</span>
              </div>
              <div className="flex items-center justify-between text-lg font-semibold text-zinc-900">
                <span>Total</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <Button asChild className="w-full">
                <Link href="/checkout">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Finalizar compra
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
