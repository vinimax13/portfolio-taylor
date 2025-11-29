"use client";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { CartProvider } from "./CartContext";
import Footer from "./Footer";
import { Toaster } from "sonner";
import { ProductCatalogProvider } from "./ProductCatalogContext";
import { usePathname } from "next/navigation";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export default function Ecommerce2Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith("/nitro-repacks/admin");

  return (
    <div className={inter.className}>
      <ProductCatalogProvider>
        <CartProvider>
          {children}
          {!isAdminPage && <Footer />}
          <Toaster position="bottom-right" richColors />
        </CartProvider>
      </ProductCatalogProvider>
    </div>
  );
}
