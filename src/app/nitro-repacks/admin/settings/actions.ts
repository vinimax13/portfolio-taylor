"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type StoreConfigData = {
  id: string;
  key: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroImage: string | null;
  flashSaleTitle: string;
  flashSaleSubtitle: string;
  flashSaleEndTime: Date | null;
  flashSaleImage: string | null;
  flashSaleProductLink: string;
  createdAt: Date;
  updatedAt: Date;
};

export async function getStoreConfig(): Promise<StoreConfigData> {
  let config = await prisma.storeConfig.findUnique({
    where: { key: "main_store" },
  });

  if (!config) {
    config = await prisma.storeConfig.create({
      data: {
        key: "main_store",
        heroTitle: "Coleção Winter Drop com sizing premium",
        heroSubtitle: "Peças em algodão pesado, lavagens exclusivas e sneakers selecionados para elevar seu outfit.",
        heroCtaText: "Ver novidades",
        heroCtaLink: "/nitro-repacks/products",
        flashSaleTitle: "Don't Miss Out!",
        flashSaleSubtitle: "Limited time offer on our best-selling gaming monitor. Get 40% off while stocks last.",
        flashSaleProductLink: "/nitro-repacks/products",
      },
    });
  }

  return config;
}

export async function updateStoreConfig(formData: FormData) {
  try {
    const heroTitle = formData.get("heroTitle") as string;
    const heroSubtitle = formData.get("heroSubtitle") as string;
    const heroCtaText = formData.get("heroCtaText") as string;
    const heroCtaLink = formData.get("heroCtaLink") as string;
    const heroImage = formData.get("heroImage") as string;

    const flashSaleTitle = formData.get("flashSaleTitle") as string;
    const flashSaleSubtitle = formData.get("flashSaleSubtitle") as string;
    const flashSaleEndTime = formData.get("flashSaleEndTime") as string;
    const flashSaleImage = formData.get("flashSaleImage") as string;
    const flashSaleProductLink = formData.get("flashSaleProductLink") as string;

    await prisma.storeConfig.upsert({
      where: { key: "main_store" },
      update: {
        heroTitle,
        heroSubtitle,
        heroCtaText,
        heroCtaLink,
        heroImage: heroImage || null,
        flashSaleTitle,
        flashSaleSubtitle,
        flashSaleEndTime: flashSaleEndTime ? new Date(flashSaleEndTime) : null,
        flashSaleImage: flashSaleImage || null,
        flashSaleProductLink,
      },
      create: {
        key: "main_store",
        heroTitle,
        heroSubtitle,
        heroCtaText,
        heroCtaLink,
        heroImage: heroImage || null,
        flashSaleTitle,
        flashSaleSubtitle,
        flashSaleEndTime: flashSaleEndTime ? new Date(flashSaleEndTime) : null,
        flashSaleImage: flashSaleImage || null,
        flashSaleProductLink,
      },
    });

    revalidatePath("/nitro-repacks");
    revalidatePath("/nitro-repacks/admin/settings");

    return { success: true };
  } catch (error) {
    console.error("Error updating store config:", error);
    return { success: false, error: "Erro ao salvar configurações" };
  }
}
