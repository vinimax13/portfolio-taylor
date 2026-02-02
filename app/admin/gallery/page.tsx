import React from 'react';
import { prisma } from '@/lib/prisma';
import AdminGalleryClient from './GalleryClient';

// Server Action-like fetching directly in component (Next.js 13+)
async function getGalleryImages() {
    try {
        const images = await prisma.galleryImage.findMany({
            orderBy: { createdAt: 'desc' },
        });
        return images;
    } catch (error) {
        console.error("Failed to fetch gallery images:", error);
        return [];
    }
}

// Ensure data is fresh
export const revalidate = 0;

export default async function AdminGalleryPage() {
    const images = await getGalleryImages();

    return <AdminGalleryClient initialImages={images} />;
}
