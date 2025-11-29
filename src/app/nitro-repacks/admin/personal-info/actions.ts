"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export type PersonalInfoData = {
  id: string;
  name: string;
  description: string;
  hairColor: string;
  eyes: string;
  height: string;
  shoeSize: string;
  bust: string;
  waist: string;
  hips: string;
};

export async function getPersonalInfo(): Promise<PersonalInfoData | null> {
  const info = await prisma.personalInfo.findFirst({
    where: { key: "default" },
  });

  return info;
}

export async function updatePersonalInfo(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const hairColor = formData.get("hairColor") as string;
    const eyes = formData.get("eyes") as string;
    const height = formData.get("height") as string;
    const shoeSize = formData.get("shoeSize") as string;
    const bust = formData.get("bust") as string;
    const waist = formData.get("waist") as string;
    const hips = formData.get("hips") as string;

    // Upsert (create or update)
    await prisma.personalInfo.upsert({
      where: { key: "default" },
      update: {
        name,
        description,
        hairColor,
        eyes,
        height,
        shoeSize,
        bust,
        waist,
        hips,
      },
      create: {
        key: "default",
        name,
        description,
        hairColor,
        eyes,
        height,
        shoeSize,
        bust,
        waist,
        hips,
      },
    });

    revalidatePath("/");
    revalidatePath("/nitro-repacks/admin/personal-info");

    return { success: true };
  } catch (error) {
    console.error("Error updating personal info:", error);
    return { success: false, error: "Erro ao atualizar informações" };
  }
}
