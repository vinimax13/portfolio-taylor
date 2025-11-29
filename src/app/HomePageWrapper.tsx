"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import HeroSection from "@/components/HeroSection";
import GallerySection from "@/components/GallerySection";
import NitroRepacksButton from "@/components/NitroRepacksButton";

type GalleryImage = {
  src: string;
  title?: string;
  subtitle?: string;
  orientation?: "portrait" | "landscape" | "square";
};

type PersonalInfo = {
  name: string;
  description: string;
  stats: Array<{ label: string; value: string }>;
};

type HomePageWrapperProps = {
  heroGallery: string[];
  galleryImages: GalleryImage[];
  personalInfo: PersonalInfo;
};

export default function HomePageWrapper({ heroGallery, galleryImages, personalInfo }: HomePageWrapperProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const stickyOpacity = useTransform(
    heroScroll,
    [0.25, 0.45, 0.75],
    [0, 1, 1],
  );
  const stickyY = useTransform(heroScroll, [0.25, 0.45], ["-48px", "0px"]);

  return (
    <main className="relative flex min-h-screen flex-col bg-black">
      <motion.div
        className="pointer-events-none fixed left-1/2 top-8 z-50 -translate-x-1/2 text-center uppercase"
        style={{ opacity: stickyOpacity, y: stickyY }}
      >
        <span className="block text-[0.6rem] tracking-[0.6em] text-zinc-500 md:text-xs">
          Sirene Agency
        </span>
        <span className="block font-heading text-2xl font-normal tracking-[0.4em] text-white md:text-4xl">
          {personalInfo.name.toUpperCase()}
        </span>
      </motion.div>

      <NitroRepacksButton />

      <HeroSection
        ref={heroRef}
        scrollProgress={heroScroll}
        name={personalInfo.name}
        headline="Editorial presence, runway discipline, timeless elegance."
        description={personalInfo.description}
        stats={personalInfo.stats}
        gallery={heroGallery}
      />

      <GallerySection images={galleryImages} />
    </main>
  );
}
