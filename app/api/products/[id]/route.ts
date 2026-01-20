
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const product = await prisma.product.findUnique({
            where: { id }
        });

        if (!product) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }

        return NextResponse.json(product);
    } catch (_) {
        return NextResponse.json({ error: 'Error fetching product' }, { status: 500 });
    }
}

import { uploadToCloudinary } from '@/lib/cloudinary';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();
        let { name, description, price, category, subCategory, brand, image, images, sizes, colors, stock, isAvailable, featured } = body;

        // Upload main image if it's a base64 string
        if (image && image.startsWith('data:image')) {
            const uploadRes = await uploadToCloudinary(image, 'nitro-products');
            if (uploadRes.success) {
                image = uploadRes.url;
            }
        }

        // Upload additional images if they are base64 strings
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

        const updatedProduct = await prisma.product.update({
            where: { id },
            data: {
                name,
                description: description || '',
                price: price ? parseFloat(price) : undefined,
                category,
                subCategory: subCategory || '',
                brand: brand || '',
                image,
                images: images || [],
                sizes: sizes || [],
                colors: colors || [],
                stock: stock ? parseInt(stock) : 0,
                isAvailable: isAvailable ?? true,
                featured: featured ?? false,
            }
        });

        return NextResponse.json(updatedProduct);
    } catch (error) {
        console.error("Error updating product:", error);
        return NextResponse.json({ error: 'Error updating product' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await prisma.product.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (_) {
        return NextResponse.json({ error: 'Error deleting product' }, { status: 500 });
    }
}
