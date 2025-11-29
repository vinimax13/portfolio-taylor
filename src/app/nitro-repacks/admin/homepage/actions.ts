"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { uploadToCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";

export type HomepageImageData = {
  id: string;
  imageUrl: string;
  title: string | null;
  subtitle: string | null;
  orientation: string;
  sortOrder: number;
  section: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export async function getHomepageImages(): Promise<HomepageImageData[]> {
  const images = await prisma.homepageImage.findMany({
    orderBy: [{ section: 'asc' }, { sortOrder: 'asc' }],
  });

  return images;
}

export async function addHomepageImage(formData: FormData) {
  try {
    const imageBase64 = formData.get("imageUrl") as string;
    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const orientation = formData.get("orientation") as string;
    const section = formData.get("section") as string;

    if (!imageBase64) {
      return { success: false, error: "Imagem é obrigatória" };
    }

    // Upload to Cloudinary
    const uploadResult = await uploadToCloudinary(
      imageBase64,
      `portfolio/homepage/${section}`
    );

    if (!uploadResult.success) {
      return {
        success: false,
        error: uploadResult.error || "Erro ao fazer upload da imagem"
      };
    }

    // Pegar a maior ordem atual da seção
    const maxOrder = await prisma.homepageImage.aggregate({
      where: { section },
      _max: { sortOrder: true },
    });

    const sortOrder = (maxOrder._max.sortOrder ?? -1) + 1;

    await prisma.homepageImage.create({
      data: {
        imageUrl: uploadResult.url!,
        title: title || null,
        subtitle: subtitle || null,
        orientation: orientation || "portrait",
        section: section || "hero",
        sortOrder,
        active: true,
      },
    });

    revalidatePath("/nitro-repacks/admin/homepage");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Error adding homepage image:", error);
    return { success: false, error: "Erro ao adicionar imagem" };
  }
}

export async function deleteHomepageImage(id: string) {
  try {
    // Get the image to extract Cloudinary public_id
    const image = await prisma.homepageImage.findUnique({
      where: { id },
    });

    if (!image) {
      return { success: false, error: "Imagem não encontrada" };
    }

    // Extract public_id from Cloudinary URL
    // URL format: https://res.cloudinary.com/[cloud]/image/upload/[version]/[public_id].[format]
    const urlParts = image.imageUrl.split('/');
    const publicIdWithExt = urlParts.slice(7).join('/'); // Get everything after /upload/
    const publicId = publicIdWithExt.replace(/\.[^.]+$/, ''); // Remove extension

    // Delete from Cloudinary (optional, won't fail if it doesn't work)
    if (publicId) {
      await deleteFromCloudinary(publicId);
    }

    // Delete from database
    await prisma.homepageImage.delete({
      where: { id },
    });

    revalidatePath("/nitro-repacks/admin/homepage");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Error deleting homepage image:", error);
    return { success: false, error: "Erro ao remover imagem" };
  }
}

export async function toggleHomepageImageStatus(id: string) {
  try {
    const image = await prisma.homepageImage.findUnique({ where: { id } });

    if (!image) {
      return { success: false, error: "Imagem não encontrada" };
    }

    await prisma.homepageImage.update({
      where: { id },
      data: { active: !image.active },
    });

    revalidatePath("/nitro-repacks/admin/homepage");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Error toggling image status:", error);
    return { success: false, error: "Erro ao atualizar status" };
  }
}

export async function updateImageOrder(id: string, newOrder: number) {
  try {
    await prisma.homepageImage.update({
      where: { id },
      data: { sortOrder: newOrder },
    });

    revalidatePath("/nitro-repacks/admin/homepage");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Error updating image order:", error);
    return { success: false, error: "Erro ao atualizar ordem" };
  }
}

export async function updateHomepageImage(formData: FormData) {
  try {
    const id = formData.get("id") as string;
    const newImageBase64 = formData.get("imageUrl") as string;
    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const orientation = formData.get("orientation") as string;

    if (!id) {
      return { success: false, error: "ID da imagem é obrigatório" };
    }

    // Get current image data
    const currentImage = await prisma.homepageImage.findUnique({
      where: { id },
    });

    if (!currentImage) {
      return { success: false, error: "Imagem não encontrada" };
    }

    let imageUrl = currentImage.imageUrl;

    // If a new image was provided, upload it and delete the old one
    if (newImageBase64 && newImageBase64.startsWith("data:")) {
      // Upload new image to Cloudinary
      const uploadResult = await uploadToCloudinary(
        newImageBase64,
        `portfolio/homepage/${currentImage.section}`
      );

      if (!uploadResult.success) {
        return {
          success: false,
          error: uploadResult.error || "Erro ao fazer upload da nova imagem"
        };
      }

      imageUrl = uploadResult.url!;

      // Delete old image from Cloudinary
      const urlParts = currentImage.imageUrl.split('/');
      const publicIdWithExt = urlParts.slice(7).join('/');
      const publicId = publicIdWithExt.replace(/\.[^.]+$/, '');

      if (publicId) {
        await deleteFromCloudinary(publicId);
      }
    }

    // Update the image in database
    await prisma.homepageImage.update({
      where: { id },
      data: {
        imageUrl,
        title: title || null,
        subtitle: subtitle || null,
        orientation: orientation || "portrait",
      },
    });

    revalidatePath("/nitro-repacks/admin/homepage");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Error updating homepage image:", error);
    return { success: false, error: "Erro ao atualizar imagem" };
  }
}
