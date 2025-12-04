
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

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, description, price, category, subCategory, brand, image, images, sizes, colors, stock, isAvailable, featured } = body;

        // Basic validation
        if (!name || !price || !category || !image) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const product = await prisma.product.create({
            data: {
                name,
                description: description || '',
                price: parseFloat(price),
                category,
                subCategory: subCategory || '',
                brand,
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
