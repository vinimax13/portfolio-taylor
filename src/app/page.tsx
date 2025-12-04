import HomePageWrapper from "./HomePageWrapper";

export const dynamic = "force-dynamic";

type GalleryImage = {
  src: string;
  title?: string;
  subtitle?: string;
  orientation?: "portrait" | "landscape" | "square";
};

// Fotos padrão
const defaultHeroGallery = [
  "/images/image-3.jpg",
  "/images/image-2.jpg",
  "/images/image-1.jpg",
  "/images/image-4.jpg",
  "/images/image-5.jpg",
  "/images/image-6.jpg",
  "/images/image-7.jpg",
  "/images/image-8.jpg",
  "/images/image-9.jpg",
  "/images/image-10.jpg",
  "/images/image-11.jpg",
];

const defaultGalleryImages: GalleryImage[] = [
  {
    src: "/images/image-1.jpg",
    title: "Vogue Editorial",
    subtitle: "Paris, 2024",
    orientation: "portrait",
  },
  {
    src: "/images/image-7.jpg",
    title: "Campaign Shoot",
    subtitle: "Milan Atelier",
    orientation: "landscape",
  },
  {
    src: "/images/image-8.jpg",
    title: "Runway Recall",
    subtitle: "London Fashion Week",
    orientation: "portrait",
  },
  {
    src: "/images/image-2.jpg",
    title: "Studio Session",
    subtitle: "Berlin, 2023",
    orientation: "portrait",
  },
  {
    src: "/images/image-3.jpg",
    title: "Beauty Close-up",
    subtitle: "Editorial Series",
    orientation: "portrait",
  },
  {
    src: "/images/image-4.jpg",
    title: "Glamour Iceland",
    subtitle: "By Davi Magg, 2016",
    orientation: "portrait",
  },
  {
    src: "/images/image-5.jpg",
    title: "Harper's Bazaar",
    subtitle: "Bangkok, 2015",
    orientation: "portrait",
  },
  {
    src: "/images/image-6.jpg",
    title: "Slim Magazine",
    subtitle: "Sao Paulo, 2017",
    orientation: "landscape",
  },
  {
    src: "/images/image-10.jpg",
    title: "Backstage",
    subtitle: "Jean Couture, 2019",
    orientation: "portrait",
  },
];

const defaultPersonalInfo = {
  name: "Taylor Vinicius",
  description: "Professional model based in São Paulo",
  stats: [
    { label: "Hair Color", value: "Blonde" },
    { label: "Eyes", value: "Blue" },
    { label: "Height", value: "188" },
    { label: "Shoe Size", value: "42" },
    { label: "Bust / Waist / Hips", value: "94 - 73 - 93" },
  ],
};

export default async function Page() {
  return (
    <HomePageWrapper
      heroGallery={defaultHeroGallery}
      galleryImages={defaultGalleryImages}
      personalInfo={defaultPersonalInfo}
    />
  );
}
