"use client";

import { motion } from "framer-motion";
import GalleryCard from "./gsap/GalleryCard";

type GalleryImage = {
  src: string;
  title?: string;
  subtitle?: string;
  orientation?: "portrait" | "landscape" | "square";
};

type GallerySectionProps = {
  heading?: string;
  eyebrow?: string;
  images: GalleryImage[];
};

const orientationFallback: Record<
  NonNullable<GalleryImage["orientation"]>,
  number
> = {
  portrait: 3 / 4,
  landscape: 4 / 3,
  square: 1,
};

export default function GallerySection({
  heading = "Editorial Portfolio",
  eyebrow = "Selected Series",
  images,
}: GallerySectionProps) {
  return (
    <section
      className="relative w-full bg-black px-6 py-24 md:px-12 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16">
        <motion.header
          className="flex flex-col gap-3 text-xs uppercase tracking-[0.5em] text-zinc-500 md:flex-row md:items-end md:justify-between md:text-[0.7rem]"
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <div className="flex flex-col gap-2">
            <span className="text-[0.55rem] tracking-[0.7em] text-zinc-600">
              {eyebrow}
            </span>
            <h2 className="font-heading text-3xl font-normal tracking-[0.32em] text-white md:text-4xl">
              {heading}
            </h2>
          </div>
          <div className="hidden items-center gap-2 text-[0.55rem] tracking-[0.6em] text-zinc-600 md:flex">
            <span>Runway</span>
            <span className="h-px w-12 bg-zinc-700" />
            <span>Studio</span>
            <span className="h-px w-12 bg-zinc-700" />
            <span>Campaign</span>
          </div>
        </motion.header>

        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
          {images.map((image, index) => {
            const defaultAspectRatio =
              (image.orientation &&
                orientationFallback[image.orientation]) ||
              orientationFallback.portrait;

            return (
              <GalleryCard
                key={image.src}
                image={image}
                index={index}
                defaultAspectRatio={defaultAspectRatio}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
