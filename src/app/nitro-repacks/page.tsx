import StorefrontChrome from "./StorefrontChrome";
import Storefront from "./view";

export const metadata = {
  title: "NITRO REPACKS",
  description: "Loja de roupas streetwear premium - NITRO REPACKS",
};

export const dynamic = "force-dynamic";

export default async function Page() {
  // Since storeConfig model doesn't exist, pass null
  const storeConfig = null;

  return (
    <StorefrontChrome>
      <Storefront storeConfig={storeConfig} />
    </StorefrontChrome>
  );
}
