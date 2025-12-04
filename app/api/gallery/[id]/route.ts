
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const body = await request.json();
        const { title, description, src } = body;
        const { id } = await params;

        const updatedImage = await prisma.galleryImage.update({
            where: { id },
            data: {
                title,
                description,
                src,
            }
        });

        return NextResponse.json(updatedImage);
    } catch (_) {
        return NextResponse.json({ error: 'Error updating image' }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await prisma.galleryImage.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (_) {
        return NextResponse.json({ error: 'Error deleting image' }, { status: 500 });
    }
}
