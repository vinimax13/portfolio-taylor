"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

type GalleryImage = {
  src: string;
  title?: string;
  subtitle?: string;
  orientation?: "portrait" | "landscape" | "square";
};

type GalleryCardProps = {
  image: GalleryImage;
  index: number;
  defaultAspectRatio: number;
};

export default function GalleryCard({
  image,
  index,
  defaultAspectRatio,
}: GalleryCardProps) {
  const [computedAspect, setComputedAspect] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "-15%"]);

  const aspectRatio = computedAspect ?? defaultAspectRatio;
  const safeAspect = aspectRatio > 0 ? aspectRatio : defaultAspectRatio;
  const paddingBottom = `${(1 / safeAspect) * 100}%`;

  return (
    <motion.div
      ref={containerRef}
      className="group relative mb-6 break-inside-avoid overflow-hidden rounded-3xl border border-white/5 bg-white/5 shadow-[0_25px_60px_-30px_rgba(0,0,0,0.6)] backdrop-blur"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay: index * 0.1, ease: "easeOut" }}
    >
      <div className="relative w-full overflow-hidden" style={{ paddingBottom, height: 0 }}>
        <motion.div
          className="absolute inset-0"
          style={{ y }}
        >
          <motion.div
            className="relative h-[120%] w-full"
            initial={{ scale: 1.3 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          >
            <Image
              src={image.src}
              alt={image.title ?? "Portfolio image"}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
              className="object-cover"
              priority={index < 2}
              onLoadingComplete={({ naturalWidth, naturalHeight }) => {
                const ratio = naturalWidth / naturalHeight;
                if (ratio > 0 && !Number.isNaN(ratio)) {
                  setComputedAspect((current) => current ?? ratio);
                }
              }}
            />
          </motion.div>
        </motion.div>

        <motion.div
          className="absolute inset-0 z-10 bg-black"
          initial={{ scaleY: 1 }}
          whileInView={{ scaleY: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.2, ease: "easeInOut" }}
          style={{ originY: 1 }}
        />

        <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        </div>
      </div>
      {(image.title || image.subtitle) && (
        <motion.div
          className="flex flex-col gap-1 px-6 pb-6 pt-4 text-[0.6rem] uppercase tracking-[0.45em] text-zinc-300"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {image.title && <span className="text-white/90">{image.title}</span>}
          {image.subtitle && <span className="text-zinc-500">{image.subtitle}</span>}
        </motion.div>
      )}
    </motion.div>
  );
}
