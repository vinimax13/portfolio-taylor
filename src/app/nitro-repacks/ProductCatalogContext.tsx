"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "./types";

type ProductCatalogState = {
  products: Product[];
  loading: boolean;
  error?: string;
  refresh: () => Promise<void>;
  upsertProduct: (product: Product) => void;
};

const ProductCatalogContext = createContext<ProductCatalogState | undefined>(undefined);

async function fetchCatalog(): Promise<Product[]> {
  const response = await fetch("/api/nitro-repacks/products", { cache: "no-store" });
  if (!response.ok) {
    const message = await response
      .json()
      .then((data) => data?.error ?? response.statusText)
      .catch(() => response.statusText);
    throw new Error(message || "Falha ao carregar catálogo");
  }
  const data = await response.json();
  if (Array.isArray(data?.products)) {
    return data.products as Product[];
  }
  if (Array.isArray(data?.data)) {
    return data.data as Product[];
  }
  return [];
}

export function ProductCatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      const catalog = await fetchCatalog();
      setProducts(catalog);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const upsertProduct = useCallback((product: Product) => {
    setProducts((prev) => {
      const index = prev.findIndex((item) => item.id === product.id);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = product;
        return copy;
      }
      return [...prev, product];
    });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<ProductCatalogState>(
    () => ({
      products,
      loading,
      error,
      refresh,
      upsertProduct,
    }),
    [products, loading, error, refresh, upsertProduct],
  );

  return <ProductCatalogContext.Provider value={value}>{children}</ProductCatalogContext.Provider>;
}

export function useProductCatalog() {
  const ctx = useContext(ProductCatalogContext);
  if (!ctx) {
    throw new Error("useProductCatalog must be used within ProductCatalogProvider");
  }
  return ctx;
}
