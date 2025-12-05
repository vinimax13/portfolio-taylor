
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
    try {
        const settings = await prisma.heroSettings.findFirst();
        return NextResponse.json(settings || {});
    } catch (_) {
        return NextResponse.json({ error: 'Error fetching hero settings' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { heroImage, modelName, subtitle, loginImage } = body;

        // Check if settings exist
        const existingSettings = await prisma.heroSettings.findFirst();

        let settings;
        if (existingSettings) {
            settings = await prisma.heroSettings.update({
                where: { id: existingSettings.id },
                data: {
                    heroImage,
                    modelName,
                    subtitle,
                    loginImage
                }
            });
        } else {
            settings = await prisma.heroSettings.create({
                data: {
                    heroImage: heroImage || '',
                    modelName: modelName || 'NITRO REPACKS',
                    subtitle: subtitle || 'Modelo da Ilha do Governador',
                    loginImage: loginImage || ''
                }
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error saving hero settings:", error);
        return NextResponse.json({ error: 'Error saving hero settings' }, { status: 500 });
    }
}
