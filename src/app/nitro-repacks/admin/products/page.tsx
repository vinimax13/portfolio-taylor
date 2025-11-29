import ProductsTable from "../view";
import { getProducts } from "../actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Nitro Repacks · Admin · Produtos",
};

export default async function ProductsAdminPage() {
  const products = await getProducts();
  return <ProductsTable products={products} />;
}
