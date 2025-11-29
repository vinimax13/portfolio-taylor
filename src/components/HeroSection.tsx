"use client";

import { forwardRef } from "react";
import Image from "next/image";
import {
  MotionValue,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";

type ModelStat = {
  label: string;
  value: string;
};

type HeroSectionProps = {
  name: string;
  agency?: string;
  headline: string;
  description: string;
  stats: ModelStat[];
  gallery: string[];
  scrollProgress?: MotionValue<number>;
};

const HeroSection = forwardRef<HTMLElement, HeroSectionProps>(
  (
    {
      name,
      agency = "Sirene",
      headline,
      description,
      stats,
      gallery,
      scrollProgress,
    },
    ref,
  ) => {
    const fallbackProgress = useMotionValue(0);
    const safeProgress = scrollProgress ?? fallbackProgress;

    const nameY = useTransform(
      safeProgress,
      [0, 0.4, 0.8],
      ["0%", "-18%", "-60%"],
    );
    const nameOpacity = useTransform(
      safeProgress,
      [0, 0.5, 0.75],
      [1, 1, 0],
    );
    const infoY = useTransform(
      safeProgress,
      [0, 0.7, 1],
      ["0%", "20%", "35%"],
    );
    const infoOpacity = useTransform(
      safeProgress,
      [0, 0.6, 0.85, 1],
      [1, 1, 0.6, 0],
    );
    const backgroundScale = useTransform(
      safeProgress,
      [0, 1],
      [1, 1.15],
    );
    const backgroundY = useTransform(
      safeProgress,
      [0, 1],
      ["0%", "-12%"],
    );

    const container = {
      hidden: { opacity: 0 },
      show: {
        opacity: 1,
        transition: {
          staggerChildren: 0.05,
          delayChildren: 0.3,
        },
      },
    };

    const item = {
      hidden: { y: 100, opacity: 0, rotateX: -90 },
      show: {
        y: 0,
        opacity: 1,
        rotateX: 0,
        transition: {
          type: "spring" as const,
          damping: 20,
          stiffness: 100
        }
      },
    };

    return (
      <motion.section
        ref={ref}
        className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-black"
      >
        <motion.div
          className="absolute inset-0"
          style={{ scale: backgroundScale, y: backgroundY }}
        >
          <Image
            src={gallery[0] ?? "/images/photo1.jpg"}
            alt={name}
            fill
            priority
            sizes="100vw"
            className="select-none object-cover brightness-[0.9] contrast-[1.05]"
          />
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/10" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/90 via-transparent to-black/80" />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-16 md:flex-row md:items-center md:gap-16 lg:px-12">
          <motion.aside
            className="w-full max-w-sm rounded-3xl border border-white/5 bg-white/5 p-8 text-sm uppercase tracking-[0.32em] text-zinc-200 backdrop-blur-md md:w-auto md:text-xs"
            style={{ y: infoY, opacity: infoOpacity }}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 1 }}
          >
            <p className="mb-6 text-[0.75rem] tracking-[0.6em] text-zinc-400">
              {agency}
            </p>
            <div className="flex flex-col gap-5 text-[0.65rem] tracking-[0.38em]">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col gap-1 text-white/80"
                >
                  <span className="text-[0.6rem] text-zinc-500">
                    {stat.label}
                  </span>
                  <span className="text-sm tracking-[0.32em] text-white md:text-base">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          </motion.aside>

          <div className="relative flex w-full flex-col items-start gap-10 md:items-stretch">
            <motion.h1
              className="flex flex-wrap gap-x-4 font-heading text-5xl font-normal uppercase tracking-[0.25em] text-white drop-shadow-[0_15px_30px_rgba(0,0,0,0.6)] md:text-7xl lg:text-8xl"
              style={{ y: nameY, opacity: nameOpacity }}
              variants={container}
              initial="hidden"
              animate="show"
            >
              {name.split(" ").map((word, i) => (
                <span key={i} className="inline-block">
                  {word.split("").map((char, j) => (
                    <motion.span key={j} variants={item} className="inline-block">
                      {char}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8 }}
            >
              <motion.p
                className="max-w-xl font-light tracking-[0.28em] text-zinc-300 md:text-sm"
                style={{ opacity: infoOpacity }}
                suppressHydrationWarning
              >
                {headline}
              </motion.p>
              <motion.p
                className="mt-4 max-w-2xl text-xs font-light uppercase tracking-[0.4em] text-zinc-400 md:text-[0.7rem]"
                style={{ opacity: infoOpacity }}
                suppressHydrationWarning
              >
                {description}
              </motion.p>
            </motion.div>

            <motion.div
              className="mt-auto flex flex-wrap gap-4"
              style={{ opacity: infoOpacity }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1 }}
            >
              {gallery.slice(1).map((src, i) => (
                <motion.div
                  key={src}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.5 + (i * 0.1) }}
                  className="group relative h-28 w-24 overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur"
                >
                  <Image
                    src={src}
                    alt={`${name} portfolio preview`}
                    fill
                    sizes="200px"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>
    );
  },
);

HeroSection.displayName = "HeroSection";

export default HeroSection;
