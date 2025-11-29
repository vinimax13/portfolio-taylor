"use client";

import { motion, type Variants } from "framer-motion";

const slots = [
  {
    slot: "Hero Gallery Cover",
    file: "/images/image-1.jpg",
    ratio: "1440 × 2160",
    tip: "Main portrait that fills the hero background.",
  },
  {
    slot: "Lookbook Feature",
    file: "/images/image-2.jpg",
    ratio: "1440 × 2160",
    tip: "Tall editorial image; works well with dramatic lighting.",
  },
  {
    slot: "Campaign Landscape",
    file: "/images/image-3.jpg",
    ratio: "1600 × 1200",
    tip: "Use a wide shot to break the vertical rhythm.",
  },
  {
    slot: "Studio Portrait",
    file: "/images/image-4.jpg",
    ratio: "1400 × 2000",
    tip: "Clean headshot or upper-body frame.",
  },
  {
    slot: "Runway Moment",
    file: "/images/image-5.jpg",
    ratio: "1440 × 2160",
    tip: "Full-body movement shot from the catwalk.",
  },
  {
    slot: "Editorial Detail",
    file: "/images/image-6.jpg",
    ratio: "1440 × 2160",
    tip: "Close-up accessories or styling highlight.",
  },
  {
    slot: "Backstage Story",
    file: "/images/image-7.jpg",
    ratio: "1440 × 2160",
    tip: "Candid preparation scene for texture.",
  },
  {
    slot: "Archive Landscape",
    file: "/images/image-8.jpg",
    ratio: "1300 × 1900",
    tip: "Horizontal or square crop to add variety.",
  },
  {
    slot: "Closing Frame",
    file: "/images/image-10.jpg",
    ratio: "1300 × 1900",
    tip: "Final hero shot that leaves a lasting impression.",
  },
];

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 32 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.04,
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

export default function PhotoPlacementGuide() {
  return (
    <section className="relative w-full bg-black px-6 py-28 md:px-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <header className="flex flex-col gap-3 text-xs uppercase tracking-[0.5em] text-zinc-500 md:flex-row md:items-end md:justify-between md:text-[0.7rem]">
          <div className="flex flex-col gap-2">
            <span className="text-[0.55rem] tracking-[0.7em] text-zinc-600">
              Monte a galeria
            </span>
            <h2 className="font-heading text-3xl font-normal tracking-[0.32em] text-white md:text-4xl">
              Onde colocar cada foto
            </h2>
          </div>
          <p className="max-w-sm text-[0.6rem] uppercase tracking-[0.4em] text-zinc-400 md:text-right">
            Substitua os arquivos listados abaixo dentro de `public/images/` com
            seus retratos em alta resolução. Cada card representa um espaço no
            layout.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {slots.map((slot, index) => (
            <motion.article
              key={slot.file}
              className="group flex h-full flex-col gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 text-white shadow-[0_25px_60px_-30px_rgba(0,0,0,0.65)] backdrop-blur-lg transition hover:border-white/20 hover:bg-white/10"
              variants={cardVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              custom={index}
            >
              <div className="flex items-center justify-between text-[0.55rem] uppercase tracking-[0.5em] text-zinc-400">
                <span>{slot.slot}</span>
                <span className="rounded-full border border-white/10 px-3 py-1 text-[0.5rem] tracking-[0.6em] text-zinc-500">
                  Slot {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-baseline gap-3">
                  <span className="text-sm uppercase tracking-[0.6em] text-zinc-500">
                    Arquivo
                  </span>
                  <span className="text-xs font-light tracking-[0.45em] text-white/80">
                    {slot.file}
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-sm uppercase tracking-[0.6em] text-zinc-500">
                    Ratio
                  </span>
                  <span className="text-xs font-light tracking-[0.45em] text-white/80">
                    {slot.ratio}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/10 px-5 py-6 text-[0.6rem] uppercase tracking-[0.4em] text-zinc-300 transition group-hover:border-white/20 group-hover:bg-white/[0.18]">
                {slot.tip}
              </div>
              <div className="mt-auto flex items-center justify-between text-[0.55rem] uppercase tracking-[0.5em] text-zinc-500">
                <span>Pasta public/images</span>
                <span>JPG ou PNG</span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
