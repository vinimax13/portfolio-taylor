import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // Shared instance
import { revalidatePath } from 'next/cache'; // Fallback
// import { revalidateTag } from 'next/cache';
import { uploadToCloudinary } from '@/lib/cloudinary';

export async function GET() {
    try {
        const images = await prisma.galleryImage.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(images);
    } catch (_) {
        return NextResponse.json({ error: 'Error fetching images' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        let { src, title, description } = body;

        if (!src || !title) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Upload to Cloudinary if base64
        if (src.startsWith('data:image')) {
            const uploadRes = await uploadToCloudinary(src, 'nitro-gallery');
            if (uploadRes.success) {
                src = uploadRes.url;
            } else {
                return NextResponse.json({ error: 'Failed to upload image to Cloudinary' }, { status: 500 });
            }
        }

        const image = await prisma.galleryImage.create({
            data: {
                src,
                title,
                description: description || '',
            }
        });

        // revalidateTag('gallery'); 
        revalidatePath('/admin/gallery'); // Ensure the page updates

        return NextResponse.json(image);
    } catch (error) {
        console.error("Error creating gallery image:", error);
        return NextResponse.json({ error: 'Error creating image' }, { status: 500 });
    }
}
