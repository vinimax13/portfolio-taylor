import StorefrontChrome from "./StorefrontChrome";
import Storefront from "./view";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "NITRO REPACKS",
  description: "Loja de roupas streetwear premium - NITRO REPACKS",
};

export const dynamic = "force-dynamic";

async function getStoreConfig() {
  const config = await prisma.storeConfig.findUnique({
    where: { key: "main_store" },
  });

  return config;
}

export default async function Page() {
  const storeConfig = await getStoreConfig();

  return (
    <StorefrontChrome>
      <Storefront storeConfig={storeConfig} />
    </StorefrontChrome>
  );
}
