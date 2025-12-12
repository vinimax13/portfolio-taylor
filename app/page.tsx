'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { HERO_BG } from './data';

// --- SHARED COMPONENTS ---
const FixedTopLabel = () => (
    <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="pointer-events-none fixed left-1/2 top-8 z-50 -translate-x-1/2 text-center uppercase mix-blend-difference"
    >
        <span className="block text-[0.6rem] tracking-[0.6em] text-zinc-400 md:text-xs">Nitro Agency</span>
        <span className="block font-black text-xl font-heading tracking-[0.4em] text-white md:text-2xl mt-1">NITRO REPACKS</span>
    </motion.div>
);

const FloatingShopButton = ({ onClick }: { onClick: () => void }) => (
    <motion.div
        initial={{ scale: 0, rotate: 180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 1 }}
        className="fixed bottom-8 right-8 z-50 cursor-pointer group"
        onClick={onClick}
    >
        <div className="relative">
            <div className="absolute inset-0 rounded-full bg-[#6d28d9] blur-xl opacity-20 group-hover:opacity-60 transition-opacity duration-500 animate-pulse"></div>
            <div className="relative overflow-hidden rounded-full border-2 border-white/20 bg-black/80 backdrop-blur-md shadow-2xl w-24 h-24 flex items-center justify-center group-hover:border-[#6d28d9] transition-colors duration-300">
                <div className="relative z-10 flex flex-col items-center justify-center">
                    <Zap className="w-8 h-8 text-[#6d28d9] fill-current mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[0.6rem] font-bold tracking-widest text-white uppercase">Shop</span>
                </div>
            </div>
        </div>
    </motion.div>
);

interface HeroSettings {
    heroImage?: string;
    modelName?: string;
    subtitle?: string;
}

const HeroModelSection = ({ onShopClick, settings }: { onShopClick: () => void, settings: HeroSettings }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"]
    });

    const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
    const yText = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
    const opacityText = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

    return (
        <section ref={ref} className="h-screen w-full relative overflow-hidden bg-black flex items-center justify-center">
            <motion.div style={{ y: yBg }} className="absolute inset-0 z-0">
                <Image
                    src={settings.heroImage || HERO_BG}
                    alt="Model Hero Background"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-70 scale-110"
                    quality={85}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-zinc-950" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />
            </motion.div>

            <motion.div
                style={{ y: yText, opacity: opacityText }}
                className="relative z-10 text-center flex flex-col items-center w-full max-w-6xl px-6"
            >
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-10"
                >
                    <h1 className="text-6xl md:text-8xl lg:text-9xl font-black italic tracking-tighter text-white drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] mix-blend-overlay">
                        {settings.modelName?.split(' ')[0] || 'NITRO'}
                    </h1>
                    <div className="h-px w-20 bg-white/50 hidden md:block"></div>
                    <h1 className="text-6xl md:text-8xl lg:text-9xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 drop-shadow-2xl">
                        {settings.modelName?.split(' ').slice(1).join(' ') || 'REPACKS'}
                    </h1>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="mt-8 flex flex-col items-center gap-2"
                >
                    <p className="max-w-xl font-light tracking-[0.2em] text-zinc-300 text-xs md:text-sm uppercase text-center">
                        Editorial presence // runway discipline // timeless elegance
                    </p>
                    <p className="max-w-2xl text-[10px] font-bold uppercase tracking-[0.4em] text-[#6d28d9]">
                        {settings.subtitle || 'Modelo da Ilha do Governador'}
                    </p>

                    <button
                        onClick={onShopClick}
                        className="mt-8 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white px-8 py-3 text-sm font-bold uppercase tracking-widest transition-all hover:scale-105 cursor-pointer"
                    >
                        Shop Collection
                    </button>
                </motion.div>
            </motion.div>

            <motion.div
                animate={{ y: [0, 10, 0], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white z-20 flex flex-col items-center gap-2 pointer-events-none"
            >
                <span className="text-[10px] uppercase tracking-widest text-zinc-400">Scroll</span>
                <ArrowDown className="w-4 h-4 text-zinc-400" />
            </motion.div>
        </section>
    );
};

const LookbookGrid = ({ images }: { images: { src: string, title: string, description: string }[] }) => {
    return (
        <section className="py-24 bg-zinc-950 relative z-20">
            <div className="container mx-auto px-6">
                <header className="flex flex-col gap-3 text-xs uppercase tracking-[0.5em] text-zinc-500 md:flex-row md:items-end md:justify-between md:text-[0.7rem] mb-16">
                    <div className="flex flex-col gap-2">
                        <span className="text-[0.55rem] tracking-[0.7em] text-[#6d28d9] font-bold">Selected Series</span>
                        <h2 className="text-3xl font-black italic tracking-tighter text-white md:text-5xl">Editorial Portfolio</h2>
                    </div>
                    <div className="hidden items-center gap-2 text-[0.55rem] tracking-[0.6em] text-zinc-600 md:flex">
                        <span>Runway</span><span className="h-px w-12 bg-zinc-800"></span><span>Studio</span><span className="h-px w-12 bg-zinc-800"></span><span>Campaign</span>
                    </div>
                </header>

                <div className="columns-1 md:columns-2 gap-6 space-y-6">
                    {images.map((item, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ delay: idx * 0.1, duration: 0.8 }}
                            className="group relative break-inside-avoid overflow-hidden rounded-sm border border-white/5 bg-zinc-900 mb-6"
                        >
                            <div className="relative w-full overflow-hidden aspect-[3/4]">
                                <Image
                                    src={item.src}
                                    alt={item.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    loading="lazy"
                                    className="object-cover transition-all duration-700 group-hover:scale-105 group-hover:brightness-110 filter grayscale group-hover:grayscale-0"
                                    quality={75}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                                    <span className="text-[#6d28d9] text-xs font-bold tracking-widest mb-1">{item.title}</span>
                                    <span className="text-white text-lg font-black italic">{item.description}</span>
                                </div>
                            </div>
                            <div className="p-4 bg-zinc-900/50 border-t border-white/5">
                                <h3 className="text-white font-bold uppercase tracking-widest text-xs mb-1">{item.title}</h3>
                                <p className="text-zinc-500 text-[10px] uppercase tracking-widest">{item.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default function Home() {
    const router = useRouter();
    const [heroSettings, setHeroSettings] = React.useState<HeroSettings>({});
    const [galleryImages, setGalleryImages] = React.useState<{ src: string, title: string, description: string }[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const [heroRes, galleryRes] = await Promise.all([
                    fetch('/api/hero'),
                    fetch('/api/gallery')
                ]);

                const heroData = await heroRes.json();
                if (heroData && !heroData.error) {
                    setHeroSettings(heroData);
                }

                const galleryData = await galleryRes.json();
                if (Array.isArray(galleryData) && galleryData.length > 0) {
                    setGalleryImages(galleryData);
                }
            } catch (error) {
                console.error("Failed to fetch data", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const navigateToShop = () => {
        router.push('/nitro-repack');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-pulse">
                    <span className="block text-[0.6rem] tracking-[0.6em] text-zinc-400 md:text-xs text-center uppercase mb-2">Nitro Agency</span>
                    <span className="block font-black text-xl font-heading tracking-[0.4em] text-white md:text-2xl">NITRO REPACKS</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white overflow-x-hidden">
            <FixedTopLabel />
            <FloatingShopButton onClick={navigateToShop} />

            <main>
                <HeroModelSection onShopClick={navigateToShop} settings={heroSettings} />
                <LookbookGrid images={galleryImages} />
            </main>
        </div>
    );
}