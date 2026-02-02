import { prisma } from '@/lib/prisma';
import ShopClient from './ShopClient';
import { Product } from '@/app/data';

// Ensure data is fresh
export const revalidate = 0;

async function getProducts(): Promise<Product[]> {
    try {
        const rawProducts = await prisma.product.findMany({
            where: {
                isAvailable: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return rawProducts.map(p => ({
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
        }));
    } catch (error) {
        console.error("Failed to fetch products:", error);
        return [];
    }
}

export default async function NitroRepackPage() {
    const products = await getProducts();

    return (
        <ShopClient initialProducts={products} />
    );
}
