
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');
        const search = searchParams.get('search');

        const where: Record<string, any> = {};

        if (category && category !== 'All') {
            where.category = category;
        }

        if (search) {
            where.name = {
                contains: search,
                mode: 'insensitive',
            };
        }

        const products = await prisma.product.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(products);
    } catch (_) {
        return NextResponse.json({ error: 'Error fetching products' }, { status: 500 });
    }
}

import { uploadToCloudinary } from '@/lib/cloudinary';

// ...

export async function POST(request: Request) {
    try {
        const body = await request.json();
        let { name, description, price, category, subCategory, brand, image, images, sizes, colors, stock, isAvailable, featured } = body;

        // Basic validation
        if (!name || !price || !category || !image) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Upload main image
        if (image && image.startsWith('data:image')) {
            const uploadRes = await uploadToCloudinary(image, 'nitro-products');
            if (uploadRes.success) {
                image = uploadRes.url;
            }
        }

        // Upload additional images
        if (images && Array.isArray(images)) {
            const uploadedImages = await Promise.all(images.map(async (img: string) => {
                if (img.startsWith('data:image')) {
                    const res = await uploadToCloudinary(img, 'nitro-products');
                    return res.success ? res.url : img;
                }
                return img;
            }));
            images = uploadedImages;
        }

        const product = await prisma.product.create({
            data: {
                name,
                description: description || '',
                price: parseFloat(price),
                category,
                subCategory: subCategory || '',
                brand: brand || '',
                image,
                images: images || [],
                sizes: sizes || [],
                colors: colors || [],
                stock: parseInt(stock) || 0,
                isAvailable: isAvailable ?? true,
                featured: featured || false,
            }
        });

        return NextResponse.json(product);
    } catch (error) {
        console.error("Error creating product:", error);
        return NextResponse.json({ error: 'Error creating product' }, { status: 500 });
    }
}
