"use client";

import Image from "next/image";
import React from "react";
import Link from "next/link";
import { CreditCard, Minus, Package, Plus, Shield, Trash2, Truck, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "../CartContext";
import { useProductCatalog } from "../ProductCatalogContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function CartView() {
  const { items, add, dec, remove, totals, applyCoupon, coupon } = useCart();
  const { products } = useProductCatalog();
  const shipping = items.length > 0 ? 5.99 : 0;
  const finalTotal = totals.total + shipping;
  const [promoCode, setPromoCode] = React.useState("");
  const [promoFeedback, setPromoFeedback] = React.useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-6 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
          <ShoppingBag className="h-10 w-10 text-gray-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Sua sacola está vazia</h2>
          <p className="text-muted-foreground">Parece que você ainda não adicionou nenhum item.</p>
        </div>
        <Button asChild className="h-11 rounded-full px-8 font-semibold uppercase tracking-widest">
          <Link href="/nitro-repacks/products">Ver produtos</Link>
        </Button>
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Sua Sacola ({items.length})</h1>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="space-y-4">
            {items.map((it) => {
              const p = products.find((x) => x.id === it.id);
              if (!p) return null;
              const v = p.variants?.find((vv) => vv.sku === it.sku);
              const unitPrice = v?.priceOverride ?? p.price;
              return (
                <Card key={`${it.id}:${it.sku ?? ""}`} className="overflow-hidden border-gray-200 shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex gap-6">
                      <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                        {p.image && (
                          <Image alt={p.name} fill className="object-cover" src={p.image} />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">{p.name}</h3>
                            {v ? (
                              <p className="text-sm text-muted-foreground mt-1">
                                {v.size ? `Tamanho: ${v.size}` : ""}
                                {v.size && v.color ? " • " : ""}
                                {v.color ? `Cor: ${v.color}` : ""}
                              </p>
                            ) : (
                              <p className="text-sm text-muted-foreground mt-1">Padrão</p>
                            )}
                          </div>
                          <p className="font-semibold text-lg">R$ {(unitPrice * it.qty).toFixed(2)}</p>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-3 rounded-full border border-gray-200 bg-white p-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full hover:bg-gray-100"
                              onClick={() => dec(it.id, it.sku)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-4 text-center text-sm font-medium">{it.qty}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full hover:bg-gray-100"
                              onClick={() => add(it.id, 1, it.sku)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => remove(it.id, it.sku)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Remover
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5">
          <Card className="sticky top-24 border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Resumo do Pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">R$ {totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Frete</span>
                  <span className="font-medium">R$ {shipping.toFixed(2)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Desconto ({totals.appliedCoupon})</span>
                    <span>- R$ {totals.discount.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>R$ {finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Cupom de desconto
                </label>
                <div className="flex gap-2">
                  <Input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Digite seu código"
                    className="bg-white border-gray-200"
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      const ok = applyCoupon(promoCode);
                      setPromoFeedback(ok ? `Aplicado: ${promoCode.toUpperCase()}` : "Cupom inválido");
                    }}
                    className="border-gray-200"
                  >
                    Aplicar
                  </Button>
                </div>
                {promoFeedback && (
                  <p className={`text-xs ${coupon ? "text-green-600" : "text-red-600"}`}>{promoFeedback}</p>
                )}
              </div>

              <Button className="w-full h-12 rounded-full text-base font-semibold bg-black text-white hover:bg-black/90">
                Finalizar Compra
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <div className="space-y-3 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Shield className="h-4 w-4 flex-shrink-0" />
                  <span>Pagamento 100% seguro</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Truck className="h-4 w-4 flex-shrink-0" />
                  <span>Entrega rápida para todo o Brasil</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Package className="h-4 w-4 flex-shrink-0" />
                  <span>Troca grátis em até 30 dias</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
