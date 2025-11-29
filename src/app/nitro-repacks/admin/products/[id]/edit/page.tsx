import { getProduct } from "../../../actions";
import ProductForm from "../../../../products/ProductForm";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
    title: "Nitro Repacks · Admin · Editar produto",
};

export default async function AdminEditProduct({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = await getProduct(id);

    if (!product) {
        notFound();
    }

    return <ProductForm initialData={product} />;
}
