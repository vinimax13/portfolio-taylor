import { prisma } from '@/lib/prisma';
import ProductDetailsClient from './ProductDetailsClient';
import { Product } from '@/app/data';

// Ensure data is fresh
export const revalidate = 0;

async function getProduct(id: string): Promise<Product | null> {
    try {
        const p = await prisma.product.findUnique({
            where: { id }
        });

        if (!p) return null;

        return {
            id: p.id,
            name: p.name,
            price: p.price,
            image: p.image,
            images: p.images,
            category: p.category,
            subCategory: p.subCategory || '',
            brand: p.brand,
            sizes: p.sizes,
            colors: p.colors,
            description: p.description,
            isAvailable: p.isAvailable,
        };
    } catch (error) {
        console.error("Failed to fetch product:", error);
        return null;
    }
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = await getProduct(id);

    return <ProductDetailsClient product={product} />;
}
