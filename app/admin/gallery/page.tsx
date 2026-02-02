import React from 'react';
import { prisma } from '@/lib/prisma';
import AdminGalleryClient from './GalleryClient';
import { unstable_cache } from 'next/cache';

// Cache the gallery images
const getGalleryImages = unstable_cache(
    async () => {
        try {
            const images = await prisma.galleryImage.findMany({
                orderBy: { createdAt: 'desc' },
            });
            return images;
        } catch (error) {
            console.error("Failed to fetch gallery images:", error);
            return [];
        }
    },
    ['gallery-images-list'], // Cache key
    {
        tags: ['gallery'] // Cache tag
    }
);

// We rely on cache tags now, but keep a fallback just in case
export const revalidate = 3600;

export default async function AdminGalleryPage() {
    const images = await getGalleryImages();

    return <AdminGalleryClient initialImages={images} />;
}
