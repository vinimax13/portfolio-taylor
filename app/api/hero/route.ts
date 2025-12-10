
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
        let { heroImage, modelName, subtitle, loginImage, registerImage, forgotPasswordImage, resetPasswordImage } = body;

        // Helper function to upload base64 images
        const uploadIfBase64 = async (image: string | undefined) => {
            if (image && image.startsWith('data:image')) {
                const uploadRes = await uploadToCloudinary(image, 'nitro-hero');
                if (uploadRes.success) {
                    return uploadRes.url;
                }
            }
            return image;
        };

        // Upload all images if they're base64
        heroImage = await uploadIfBase64(heroImage);
        loginImage = await uploadIfBase64(loginImage);
        registerImage = await uploadIfBase64(registerImage);
        forgotPasswordImage = await uploadIfBase64(forgotPasswordImage);
        resetPasswordImage = await uploadIfBase64(resetPasswordImage);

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
                    registerImage,
                    forgotPasswordImage,
                    resetPasswordImage
                }
            });
        } else {
            settings = await prisma.heroSettings.create({
                data: {
                    heroImage: heroImage || '',
                    modelName: modelName || 'NITRO REPACKS',
                    subtitle: subtitle || 'Modelo da Ilha do Governador',
                    loginImage: loginImage || '',
                    registerImage: registerImage || '',
                    forgotPasswordImage: forgotPasswordImage || '',
                    resetPasswordImage: resetPasswordImage || ''
                }
            });
        }

        return NextResponse.json(settings);
    } catch (error) {
        console.error("Error saving hero settings:", error);
        return NextResponse.json({ error: 'Error saving hero settings' }, { status: 500 });
    }
}


