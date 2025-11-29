import StorefrontChrome from "./StorefrontChrome";
import Storefront from "./view";

export const metadata = {
  title: "NITRO REPACKS",
  description: "Loja de roupas streetwear premium - NITRO REPACKS",
};

export default function Page() {
  return (
    <StorefrontChrome>
      <Storefront />
    </StorefrontChrome>
  );
}
