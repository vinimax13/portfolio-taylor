import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { CartProvider } from "./CartContext";
import Footer from "./Footer";
import { ToastProvider } from "./Toast";
import { ProductCatalogProvider } from "./ProductCatalogContext";

export const metadata: Metadata = {
  title: "NITRO REPACKS",
  description: "Loja de roupas streetwear premium - NITRO REPACKS",
};

const inter = Inter({ subsets: ["latin"], display: "swap" });

export default function Ecommerce2Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={inter.className}>
      <ProductCatalogProvider>
        <CartProvider>
          <ToastProvider>
            {children}
            <Footer />
          </ToastProvider>
        </CartProvider>
      </ProductCatalogProvider>
    </div>
  );
}
