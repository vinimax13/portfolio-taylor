'use client';

import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { HERO_BG } from '../data';

// --- SHARED COMPONENTS ---
const FixedTopLabel = () => (
    <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed left-1/2 top-8 z-50 -translate-x-1/2 text-center"
        style={{ willChange: 'opacity, transform' }}
    >
        <div className="px-8 py-3 rounded-full backdrop-blur-xl bg-black/30 border border-white/5">
            <div className="flex items-center gap-3">
                <div className="h-px w-8 bg-gradient-to-r from-transparent to-white/20"></div>
                <div>
                    <span className="block text-[0.65rem] tracking-[0.5em] text-zinc-400 md:text-xs font-medium">Nitro Agency</span>
                    <span className="block font-black text-lg md:text-xl tracking-tighter italic text-white mt-0.5">NITRO REPACKS</span>
                </div>
                <div className="h-px w-8 bg-gradient-to-l from-transparent to-white/20"></div>
            </div>
        </div>
    </motion.div>
);

const FloatingShopButton = ({ onClick }: { onClick: () => void }) => {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const ref = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;
        const { clientX, clientY } = e;
        const { height, width, left, top } = ref.current.getBoundingClientRect();
        const middleX = clientX - (left + width / 2);
        const middleY = clientY - (top + height / 2);
        setPosition({ x: middleX * 0.3, y: middleY * 0.3 });
    };

    const reset = () => setPosition({ x: 0, y: 0 });

    return (
        <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
                type: "spring", 
                stiffness: 260, 
                damping: 20, 
                delay: 1
            }}
            className="fixed bottom-8 right-8 z-50 cursor-pointer group"
            onClick={onClick}
            style={{ willChange: 'transform' }}
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={reset}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            <motion.div
                animate={position}
                transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
                className="relative"
            >
                {/* Pulsing glow effect */}
                <motion.div 
                    className="absolute inset-0 rounded-full bg-[#6d28d9] blur-2xl"
                    animate={{ 
                        scale: [1, 1.15, 1],
                        opacity: [0, 0.4, 0]
                    }}
                    transition={{ 
                        repeat: Infinity, 
                        duration: 2.5, 
                        ease: "easeInOut" 
                    }}
                />
                
                {/* Hover glow */}
                <motion.div 
                    className="absolute inset-0 rounded-full bg-[#6d28d9] blur-xl opacity-0 group-hover:opacity-60"
                    transition={{ duration: 0.4 }}
                />

                {/* Main button */}
                <div className="relative overflow-hidden rounded-full border border-white/10 bg-black/70 backdrop-blur-xl shadow-2xl w-20 h-20 md:w-24 md:h-24 flex items-center justify-center group-hover:border-[#6d28d9]/60 group-hover:bg-black/90 transition-all duration-500">
                    {/* Shine effect */}
                    <motion.div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100"
                        initial={{ x: '-100%' }}
                        whileHover={{ 
                            x: ['100%', '100%'],
                            transition: { duration: 0.6, ease: "easeInOut" }
                        }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12" />
                    </motion.div>

                    <div className="relative z-10 flex flex-col items-center justify-center">
                        <motion.div
                            animate={{ 
                                rotate: [0, 5, -5, 0],
                            }}
                            transition={{ 
                                repeat: Infinity, 
                                duration: 3,
                                ease: "easeInOut"
                            }}
                            className="group-hover:rotate-0"
                        >
                            <Zap className="w-6 h-6 md:w-8 md:h-8 text-[#6d28d9] fill-current mb-1 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                        </motion.div>
                        <motion.span 
                            className="text-[0.55rem] md:text-[0.6rem] font-bold tracking-[0.2em] text-white uppercase"
                            animate={{ opacity: [1, 0.7, 1] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                        >
                            Shop
                        </motion.span>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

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
                    className="object-cover opacity-75 scale-110"
                    quality={90}
                    placeholder="blur"
                    blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/90" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/50" />
            </motion.div>

            <motion.div
                style={{ y: yText, opacity: opacityText }}
                className="relative z-10 text-center flex flex-col items-center w-full max-w-7xl px-6"
            >
                <motion.div
                    initial={{ opacity: 0, y: 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                    className="flex flex-col items-center justify-center gap-6 md:gap-8"
                    style={{ willChange: 'opacity, transform' }}
                >
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
                        <motion.h1 
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
                            className="text-7xl md:text-8xl lg:text-[10rem] font-black italic tracking-tighter text-white leading-[0.9] drop-shadow-[0_4px_40px_rgba(0,0,0,0.8)]"
                        >
                            {settings.modelName?.split(' ')[0] || 'NITRO'}
                        </motion.h1>
                        <motion.div 
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.6, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
                            className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent via-white/40 to-transparent hidden md:block"
                        />
                        <motion.h1 
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
                            className="text-7xl md:text-8xl lg:text-[10rem] font-black italic tracking-tighter text-white leading-[0.9] drop-shadow-[0_4px_40px_rgba(0,0,0,0.8)]"
                        >
                            {settings.modelName?.split(' ').slice(1).join(' ') || 'REPACKS'}
                        </motion.h1>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-12 md:mt-16 flex flex-col items-center gap-4"
                >
                    <div className="px-8 py-4 rounded-full backdrop-blur-xl bg-black/20 border border-white/5">
                        <p className="max-w-2xl font-light tracking-[0.15em] text-white/90 text-xs md:text-sm uppercase text-center">
                            Editorial presence <span className="text-white/30">//</span> runway discipline <span className="text-white/30">//</span> timeless elegance
                        </p>
                    </div>
                    <div className="px-6 py-2.5 rounded-full backdrop-blur-xl bg-[#6d28d9]/10 border border-[#6d28d9]/20">
                        <p className="max-w-2xl text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-[#6d28d9]">
                            {settings.subtitle || 'Modelo da Ilha do Governador'}
                        </p>
                    </div>

                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onShopClick}
                        className="mt-6 bg-white hover:bg-[#6d28d9] text-black hover:text-white px-10 py-4 text-xs font-bold uppercase tracking-[0.2em] transition-all duration-300 cursor-pointer border border-white/20 hover:border-[#6d28d9]"
                    >
                        Shop Collection
                    </motion.button>
                </motion.div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.5 }}
                className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3 pointer-events-none"
            >
                <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="flex flex-col items-center gap-2"
                >
                    <span className="text-[9px] uppercase tracking-[0.3em] text-white/60 font-medium">Scroll</span>
                    <div className="w-px h-12 bg-gradient-to-b from-white/40 via-white/20 to-transparent"></div>
                    <ArrowDown className="w-4 h-4 text-white/50" />
                </motion.div>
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
                            whileHover={{ y: -8 }}
                            className="group relative break-inside-avoid overflow-hidden rounded-sm border border-white/5 bg-zinc-900 mb-6 cursor-pointer transition-shadow duration-500 hover:border-white/10 hover:shadow-2xl"
                        >
                            <div className="relative w-full overflow-hidden aspect-[3/4]">
                                <Image
                                    src={item.src}
                                    alt={item.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                    loading="lazy"
                                    className="object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-110 filter grayscale group-hover:grayscale-0"
                                    quality={75}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6 md:p-8">
                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }}
                                        whileHover={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.1, duration: 0.4 }}
                                        className="space-y-2"
                                    >
                                        <span className="text-[#6d28d9] text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase block">{item.title}</span>
                                        <span className="text-white text-xl md:text-2xl font-black italic leading-tight block">{item.description}</span>
                                    </motion.div>
                                </div>
                                {/* Subtle indicator when not hovering */}
                                <div className="absolute top-4 right-4 w-2 h-2 bg-white/20 rounded-full opacity-100 group-hover:opacity-0 transition-opacity duration-300"></div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

interface HomeClientProps {
    heroSettings: HeroSettings;
    galleryImages: { src: string, title: string, description: string }[];
}

export default function HomeClient({ heroSettings, galleryImages }: HomeClientProps) {
    const router = useRouter();

    const navigateToShop = () => {
        router.push('/nitro-repack');
    };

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

