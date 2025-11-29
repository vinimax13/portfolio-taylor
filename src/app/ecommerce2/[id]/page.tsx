import { Metadata } from "next";
import BackToTemplates from "@/components/BackToTemplates";
import ProductDetail from "@/app/ecommerce2/[id]/view";
import { getProductById } from "../data/product-store";
import StorefrontChrome from "../StorefrontChrome";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  return {
    title: product ? `${product.name} - E-commerce 2.0` : "Produto - E-commerce 2.0",
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product)
    return (
      <StorefrontChrome>
        <BackToTemplates />
        <div className="container mx-auto p-6">Produto não encontrado.</div>
      </StorefrontChrome>
    );
  return (
    <StorefrontChrome>
      <BackToTemplates />
      <ProductDetail product={product} />
    </StorefrontChrome>
  );
}
