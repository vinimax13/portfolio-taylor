
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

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
        const { src, title, description } = body;

        if (!src || !title) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const image = await prisma.galleryImage.create({
            data: {
                src,
                title,
                description: description || '',
            }
        });

        return NextResponse.json(image);
    } catch (_) {
        return NextResponse.json({ error: 'Error creating image' }, { status: 500 });
    }
}
