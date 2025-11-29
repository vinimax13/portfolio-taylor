"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "./CartContext";
import type { CartState } from "./CartContext";
import { toast } from "sonner";
import type { Product } from "./types";
import Filters, { type FiltersState } from "./products/Filters";
import ProductCard from "./components/ProductCard";
import { getPriceBounds, priceWindow, resolveBrand, resolveCategory } from "./utils/catalog";
import { useProductCatalog } from "./ProductCatalogContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

const COLLECTION_FILTERS: Array<{ label: string; categories: string[] }> = [
  { label: "Novidades", categories: [] },
  { label: "Sneakers", categories: ["Sneakers"] },
  { label: "Apparel", categories: ["Apparel"] },
];

const SORT_OPTIONS = [
  { label: "Mais desejados", value: "featured" },
  { label: "Preço: menor", value: "price-asc" },
  { label: "Preço: maior", value: "price-desc" },
  { label: "Nome A-Z", value: "name" },
];

const CUSTOM_COLLECTION = "Custom";

type StoreConfig = {
  id: string;
  key: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroImage: string | null;
  flashSaleTitle: string;
  flashSaleSubtitle: string;
  flashSaleEndTime: Date | null;
  flashSaleImage: string | null;
  flashSaleProductLink: string;
  createdAt: Date;
  updatedAt: Date;
} | null;

type StorefrontProps = {
  storeConfig: StoreConfig;
};

export default function Storefront({ storeConfig }: StorefrontProps) {
  const { add } = useCart();
  const { products, loading } = useProductCatalog();
  const [filters, setFilters] = useState<FiltersState>({ categories: [], brands: [], priceRange: [0, 0] });
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCollection, setActiveCollection] = useState<string>(COLLECTION_FILTERS[0]?.label ?? "Novidades");
  const [sort, setSort] = useState<string>(SORT_OPTIONS[0]?.value ?? "featured");

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(resolveCategory(p.name)));
    return Array.from(set);
  }, [products]);
  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(resolveBrand(p.name)));
    return Array.from(set);
  }, [products]);

  const priceBounds = useMemo(() => (products.length ? getPriceBounds(products) : [0, 0] as [number, number]), [products]);

  useEffect(() => {
    if (!products.length) return;
    setFilters((current) => {
      const [min, max] = current.priceRange;
      if (min === 0 && max === 0) {
        return { ...current, priceRange: priceBounds };
      }
      return current;
    });
  }, [products, priceBounds]);

  const handleFiltersChange = (next: FiltersState) => {
    setFilters(next);
    const matched = COLLECTION_FILTERS.find((entry) => arraysEqual(entry.categories, next.categories));
    setActiveCollection(matched ? matched.label : CUSTOM_COLLECTION);
  };

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const category = resolveCategory(product.name);
      const brand = resolveBrand(product.name);
      const [minPrice, maxPrice] = priceWindow(product);
      const categoryOk = filters.categories.length ? filters.categories.includes(category) : true;
      const brandOk = filters.brands.length ? filters.brands.includes(brand) : true;
      const [filterMin, filterMax] = filters.priceRange;
      const isPriceFilterActive = filterMin !== 0 || filterMax !== 0;
      const priceOk = !isPriceFilterActive || (minPrice <= filterMax && maxPrice >= filterMin);
      const searchOk = search ? product.name.toLowerCase().includes(search.toLowerCase()) : true;
      return categoryOk && brandOk && priceOk && searchOk;
    });
  }, [filters, search, products]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => priceWindow(a)[0] - priceWindow(b)[0]);
      case "price-desc":
        return list.sort((a, b) => priceWindow(b)[1] - priceWindow(a)[1]);
      case "name":
        return list.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list;
    }
  }, [filtered, sort]);

  return (
    <div className="bg-white text-gray-900">
      <div className="container mx-auto px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <AnnouncementBar />
        <Hero
          onPrimaryCta={() => handleFiltersChange({ ...filters, categories: [] })}
          config={storeConfig}
        />
        <FlashSaleHighlight config={storeConfig} />

        <section className="mt-10 flex flex-wrap items-center gap-3">
          {COLLECTION_FILTERS.map((collection) => (
            <Button
              key={collection.label}
              onClick={() => handleFiltersChange({ ...filters, categories: collection.categories })}
              className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition h-auto ${activeCollection === collection.label
                ? "bg-black text-white hover:bg-black/90 hover:text-white"
                : "bg-white text-gray-600 border-gray-200 hover:bg-white hover:border-gray-400 hover:text-gray-600"
                }`}
            >
              {collection.label}
            </Button>
          ))}
          <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Procure por camisetas, tênis..."
                className="h-9 min-w-[220px] rounded-full pl-9"
              />
            </div>
            <Button
              variant="outline"
              className="h-9 rounded-full lg:hidden"
              onClick={() => setShowFilters(true)}
            >
              Filtros
            </Button>
          </div>
        </section>

        <section id="colecao" className="mt-10 flex gap-8">
          <div className="hidden lg:block">
            <Filters
              values={filters}
              onChange={handleFiltersChange}
              allCategories={categories}
              allBrands={brands}
              priceBounds={priceBounds}
            />
          </div>

          <div className="flex-1 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {sorted.length} peças selecionadas para sua vibe streetwear
              </p>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="h-9 w-[180px] rounded-full">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {sorted.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAdd={(sku) => handleAdd(product, sku, add)}
                  detailHref={`/nitro-repacks/${product.id}`}
                  variant="storefront"
                />
              ))}
            </div>

            {!loading && sorted.length === 0 && (
              <div className="rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground">
                Nenhum produto corresponde aos filtros. Ajuste as opções e tente novamente.
              </div>
            )}
          </div>
        </section>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setShowFilters(false)}>
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] rounded-t-3xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Refinar busca</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)}>
                Fechar
              </Button>
            </div>
            <Filters
              values={filters}
              onChange={handleFiltersChange}
              allCategories={categories}
              allBrands={brands}
              priceBounds={priceBounds}
            />
          </div>
        </div>
      )}

      {loading && (
        <div className="mx-auto mt-8 max-w-5xl rounded-3xl border border-dashed border-gray-200 bg-white/70 px-6 py-5 text-center text-sm text-muted-foreground">
          Carregando produtos...
        </div>
      )}
    </div>
  );
}

function handleAdd(product: Product, sku: string | undefined, add: CartState["add"]) {
  add(product.id, 1, sku);
  toast.success("Adicionado à sacola", {
    description: product.name,
  });
}

function arraysEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((item, index) => item === sortedB[index]);
}

function FlashSaleHighlight({ config }: { config: StoreConfig }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!config?.flashSaleEndTime) return;

    const calculateTimeLeft = () => {
      const difference = new Date(config.flashSaleEndTime!).getTime() - new Date().getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [config?.flashSaleEndTime]);

  const imageUrl =
    config?.flashSaleImage ||
    "https://images.unsplash.com/photo-1555529771-835f59fc5efe?q=80&w=1200&auto=format&fit=crop";
  const title = config?.flashSaleTitle || "Don't Miss Out!";
  const subtitle =
    config?.flashSaleSubtitle ||
    "Limited time offer on our best-selling gaming monitor. Get 40% off while stocks last.";
  const productLink = config?.flashSaleProductLink || "/nitro-repacks/products";

  return (
    <section className="relative mt-12 overflow-hidden rounded-3xl border border-gray-200 bg-white px-6 py-12 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.45)] sm:px-10 lg:px-14">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-rose-200/50 via-white to-transparent" />
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <div className="relative order-last lg:order-first">
          <div className="relative w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 shadow-2xl">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={imageUrl}
                alt="Flash sale product"
                fill
                sizes="(min-width: 1024px) 40vw, (min-width: 768px) 60vw, 90vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="absolute -right-6 -bottom-6 -z-10 h-40 w-40 rounded-full bg-rose-200/40 blur-3xl" />
        </div>
        <div className="text-center lg:text-left">
          <span className="mb-4 inline-flex items-center justify-center rounded-md bg-rose-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-white">
            Flash Sale
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{title}</h2>
          <p className="mt-4 text-base text-gray-600">{subtitle}</p>
          {config?.flashSaleEndTime && (
            <div className="mt-8">
              <h3 className="text-xs font-semibold uppercase tracking-[0.35em] text-rose-500">
                Time Remaining
              </h3>
              <div className="mt-4 flex justify-center gap-4 sm:gap-6 lg:justify-start">
                {[
                  { label: "days", value: timeLeft.days.toString().padStart(2, "0") },
                  { label: "hours", value: timeLeft.hours.toString().padStart(2, "0") },
                  { label: "minutes", value: timeLeft.minutes.toString().padStart(2, "0") },
                  { label: "seconds", value: timeLeft.seconds.toString().padStart(2, "0") },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col items-center">
                    <span className="text-2xl font-semibold text-gray-900 sm:text-3xl">
                      {item.value}
                    </span>
                    <span className="text-xs uppercase text-gray-500">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
            <Button className="h-10 w-full sm:w-auto px-6 font-semibold bg-black text-white hover:bg-black/90">
              Shop the Sale
            </Button>
            <Button variant="outline" className="h-10 w-full sm:w-auto px-6 font-semibold" asChild>
              <Link href={productLink}>Ver Detalhes do Produto</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function AnnouncementBar() {
  return (
    <div className="mb-6 flex items-center justify-between rounded-full border border-dashed border-gray-300 bg-white/70 px-6 py-2 text-xs uppercase tracking-[0.3em] text-gray-600">
      <span>Drop exclusivo FW25 liberado</span>
      <span className="hidden sm:inline-flex items-center gap-2 text-gray-500">
        Frete grátis acima de R$ 600
      </span>
    </div>
  );
}

function Hero({ onPrimaryCta, config }: { onPrimaryCta: () => void; config: StoreConfig }) {
  const title = config?.heroTitle || "Coleção Winter Drop com sizing premium";
  const subtitle =
    config?.heroSubtitle ||
    "Peças em algodão pesado, lavagens exclusivas e sneakers selecionados para elevar seu outfit. Garanta o seu antes de esgotar.";
  const ctaText = config?.heroCtaText || "Ver novidades";
  const heroImageUrl = config?.heroImage;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-black via-gray-900 to-gray-700 px-6 py-12 text-white sm:px-10 lg:px-16">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-white/60">
            NITRO REPACKS · Drop 07
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="max-w-lg text-sm text-white/80">{subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={onPrimaryCta}
              className="rounded-full bg-white text-black hover:bg-white/80 hover:text-black"
            >
              {ctaText}
            </Button>
            <Button
              variant="outline"
              className="rounded-full border-white/40 text-white hover:bg-white/10 hover:text-white bg-transparent h-10 px-5"
              asChild
            >
              <a href="#colecao">Ver coleção completa</a>
            </Button>
          </div>
        </div>
        <div className="relative hidden justify-end lg:flex">
          {heroImageUrl ? (
            <div className="relative h-64 w-64 rotate-3 overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl shadow-black/30">
              <Image src={heroImageUrl} alt="Banner destaque" fill className="object-cover" />
            </div>
          ) : (
            <>
              <div className="relative h-64 w-64 rotate-3 overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl shadow-black/30">
                <Image
                  src="/images/streetwear/tee-worldwide.jpg"
                  alt="Camiseta destaque"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-10 -left-6 hidden h-48 w-48 -rotate-6 overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl shadow-black/30 lg:block">
                <Image
                  src="/images/streetwear/adidas-grey-gum.jpg"
                  alt="Sneaker destaque"
                  fill
                  className="object-cover"
                />
              </div>
            </>
          )}
        </div>
      </div>
      <div className="mt-10 grid gap-3 text-xs uppercase tracking-[0.3em] text-white/70 sm:grid-cols-3">
        <span>Drop semanal · 20:00</span>
        <span>Pagamentos com Stripe · 3x sem juros*</span>
        <span>Embalagem colecionável</span>
      </div>
    </section>
  );
}














