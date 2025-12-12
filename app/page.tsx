import { prisma } from '@/lib/prisma';
import HomeClient from './components/HomeClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Taylor Souza - Portfolio | NITRO REPACKS",
  description: "Editorial presence, runway discipline, timeless elegance. Portfolio of Taylor Souza, modelo da Ilha do Governador.",
  keywords: ["portfolio", "model", "fashion", "editorial", "Taylor Souza", "Nitro Repacks"],
  authors: [{ name: "Nitro Agency" }],
  openGraph: {
    title: "Taylor Souza - Portfolio | NITRO REPACKS",
    description: "Editorial presence, runway discipline, timeless elegance.",
    type: "website",
  },
};

async function getHeroSettings() {
    try {
        const settings = await prisma.heroSettings.findFirst();
        return settings || {};
    } catch {
        return {};
    }
}

async function getGalleryImages() {
    try {
        const images = await prisma.galleryImage.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return images.map(img => ({
            src: img.src,
            title: img.title,
            description: img.description || ''
        }));
    } catch {
        return [];
    }
}

export default async function Home() {
    const [heroSettings, galleryImages] = await Promise.all([
        getHeroSettings(),
        getGalleryImages()
    ]);

    return <HomeClient heroSettings={heroSettings} galleryImages={galleryImages} />;
}