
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

import { uploadToCloudinary } from '@/lib/cloudinary';

// ...

export async function POST(request: Request) {
    try {
        const body = await request.json();
        let { heroImage, modelName, subtitle, loginImage, registerImage } = body;

        // Upload heroImage if it's base64
        if (heroImage && heroImage.startsWith('data:image')) {
            const uploadRes = await uploadToCloudinary(heroImage, 'nitro-hero');
            if (uploadRes.success) {
                heroImage = uploadRes.url;
            }
        }

        // Upload loginImage if it's base64
        if (loginImage && loginImage.startsWith('data:image')) {
            const uploadRes = await uploadToCloudinary(loginImage, 'nitro-hero');
            if (uploadRes.success) {
                loginImage = uploadRes.url;
            }
        }

        // Upload registerImage if it's base64
        if (registerImage && registerImage.startsWith('data:image')) {
            const uploadRes = await uploadToCloudinary(registerImage, 'nitro-hero');
            if (uploadRes.success) {
                registerImage = uploadRes.url;
            }
        }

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
                    loginImage,
                    registerImage
                }
            });
        } else {
            settings = await prisma.heroSettings.create({
                data: {
                    heroImage: heroImage || '',
                    modelName: modelName || 'NITRO REPACKS',
                    subtitle: subtitle || 'Modelo da Ilha do Governador',
                    loginImage: loginImage || '',
                    registerImage: registerImage || ''
                }
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error saving hero settings:", error);
        return NextResponse.json({ error: 'Error saving hero settings' }, { status: 500 });
    }
}

