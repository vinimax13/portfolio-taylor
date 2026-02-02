import { prisma } from '@/lib/prisma';
import ShopClient from './ShopClient';
import { Product } from '@/app/data';
import { unstable_cache } from 'next/cache';

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

// Cache the product fetching
const getProducts = unstable_cache(
    async (): Promise<Product[]> => {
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
    },
    ['products-list'], // Cache key
    {
        revalidate: 60, // Revalidate every 60 seconds
        tags: ['products'] // Cache tag
    }
);

export default async function NitroRepackPage() {
    const products = await getProducts();

    return (
        <ShopClient initialProducts={products} />
    );
}
