import { getHomepageImages } from "./actions";
import HomepageImagesView from "./view";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gerenciar Homepage - Nitro Repacks Admin",
};

export default async function HomepageImagesPage() {
  const images = await getHomepageImages();

  return <HomepageImagesView initialImages={images} />;
}
