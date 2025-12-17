'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, X } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';
import { compressImage } from '@/lib/imageUtils';

interface HeroSettings {
    id?: string;
    heroImage: string;
    modelName: string;
    subtitle: string;
    loginImage?: string;
    registerImage?: string;
    forgotPasswordImage?: string;
    resetPasswordImage?: string;
}

interface GalleryImage {
    id: string;
    src: string;
    title: string;
    description: string;
}

export default function AdminHeroPage() {
    const [heroSettings, setHeroSettings] = useState<HeroSettings>({
        heroImage: '',
        modelName: 'NITRO REPACKS',
        subtitle: 'Modelo da Ilha do Governador',
        loginImage: '',
        registerImage: '',
        forgotPasswordImage: '',
        resetPasswordImage: ''
    });
    const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
    const [form, setForm] = useState(heroSettings);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);
    const [activeField, setActiveField] = useState<'heroImage' | 'loginImage' | 'registerImage' | 'forgotPasswordImage' | 'resetPasswordImage'>('heroImage');

    useEffect(() => {
        fetch('/api/hero')
            .then(res => res.json())
            .then(data => {
                if (data && !data.error) {
                    setHeroSettings(data);
                    setForm(data);
                }
            })
            .catch(err => console.error("Failed to fetch hero settings", err));

        fetch('/api/gallery')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setGalleryImages(data);
                }
            })
            .catch(err => console.error("Failed to fetch gallery images", err));
    }, []);



    // ...

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'heroImage' | 'loginImage' | 'registerImage' | 'forgotPasswordImage' | 'resetPasswordImage') => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                toast.info("Otimizando imagem...");
                const base64 = await compressImage(file);
                setForm({ ...form, [field]: base64 });
                toast.success("Imagem otimizada com sucesso!");
            } catch (error) {
                toast.error("Erro ao processar imagem.");
            }
        }
    };

    const openGallery = (field: 'heroImage' | 'loginImage' | 'registerImage' | 'forgotPasswordImage' | 'resetPasswordImage') => {
        setActiveField(field);
        setIsGalleryOpen(true);
    };

    const handleSave = async () => {
        try {
            const response = await fetch('/api/hero', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });

            if (response.ok) {
                const updated = await response.json();
                setHeroSettings(updated);
                toast.success("Configurações da Hero salvas!");
            } else {
                toast.error("Erro ao salvar configurações.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Erro ao conectar com servidor.");
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">CONFIGURAÇÃO DA HERO</h2>

            {/* Textos */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500">Textos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Nome do Modelo</label>
                        <input
                            className="w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9]"
                            value={form.modelName}
                            onChange={e => setForm({ ...form, modelName: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Subtítulo</label>
                        <input
                            className="w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9]"
                            value={form.subtitle}
                            onChange={e => setForm({ ...form, subtitle: e.target.value })}
                        />
                    </div>
                </div>
            </div>

            {/* Grid de Imagens */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {/* Hero Image */}
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Imagem Hero</h3>
                    <div className="aspect-[4/3] bg-slate-100 rounded overflow-hidden relative group border border-slate-200">
                        {form.heroImage ? (
                            <Image src={form.heroImage} fill className="object-cover" alt="Hero Preview" sizes="300px" />
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400 text-xs">Sem imagem</div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <label className="cursor-pointer bg-white text-slate-900 px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-slate-200 transition-colors">
                                Upload
                                <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'heroImage')} />
                            </label>
                            <button onClick={() => openGallery('heroImage')} className="bg-[#6d28d9] text-white px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-[#5b21b6] transition-colors cursor-pointer">
                                Galeria
                            </button>
                        </div>
                    </div>
                </div>

                {/* Login Image */}
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Imagem Login</h3>
                    <div className="aspect-[4/3] bg-slate-100 rounded overflow-hidden relative group border border-slate-200">
                        {form.loginImage ? (
                            <Image src={form.loginImage} fill className="object-cover" alt="Login Preview" sizes="300px" />
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400 text-xs">Sem imagem</div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <label className="cursor-pointer bg-white text-slate-900 px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-slate-200 transition-colors">
                                Upload
                                <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'loginImage')} />
                            </label>
                            <button onClick={() => openGallery('loginImage')} className="bg-[#6d28d9] text-white px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-[#5b21b6] transition-colors cursor-pointer">
                                Galeria
                            </button>
                        </div>
                    </div>
                </div>

                {/* Register Image */}
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Imagem Registro</h3>
                    <div className="aspect-[4/3] bg-slate-100 rounded overflow-hidden relative group border border-slate-200">
                        {form.registerImage ? (
                            <Image src={form.registerImage} fill className="object-cover" alt="Register Preview" sizes="300px" />
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400 text-xs">Sem imagem</div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <label className="cursor-pointer bg-white text-slate-900 px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-slate-200 transition-colors">
                                Upload
                                <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'registerImage')} />
                            </label>
                            <button onClick={() => openGallery('registerImage')} className="bg-[#6d28d9] text-white px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-[#5b21b6] transition-colors cursor-pointer">
                                Galeria
                            </button>
                        </div>
                    </div>
                </div>

                {/* Forgot Password Image */}
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Esqueci Senha</h3>
                    <div className="aspect-[4/3] bg-slate-100 rounded overflow-hidden relative group border border-slate-200">
                        {form.forgotPasswordImage ? (
                            <Image src={form.forgotPasswordImage} fill className="object-cover" alt="Forgot Password Preview" sizes="300px" />
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400 text-xs">Sem imagem</div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <label className="cursor-pointer bg-white text-slate-900 px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-slate-200 transition-colors">
                                Upload
                                <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'forgotPasswordImage')} />
                            </label>
                            <button onClick={() => openGallery('forgotPasswordImage')} className="bg-[#6d28d9] text-white px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-[#5b21b6] transition-colors cursor-pointer">
                                Galeria
                            </button>
                        </div>
                    </div>
                </div>

                {/* Reset Password Image */}
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Redefinir Senha</h3>
                    <div className="aspect-[4/3] bg-slate-100 rounded overflow-hidden relative group border border-slate-200">
                        {form.resetPasswordImage ? (
                            <Image src={form.resetPasswordImage} fill className="object-cover" alt="Reset Password Preview" sizes="300px" />
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400 text-xs">Sem imagem</div>
                        )}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <label className="cursor-pointer bg-white text-slate-900 px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-slate-200 transition-colors">
                                Upload
                                <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'resetPasswordImage')} />
                            </label>
                            <button onClick={() => openGallery('resetPasswordImage')} className="bg-[#6d28d9] text-white px-3 py-1.5 rounded font-bold text-xs uppercase hover:bg-[#5b21b6] transition-colors cursor-pointer">
                                Galeria
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <button onClick={handleSave} className="w-full bg-slate-900 text-white py-4 font-bold uppercase tracking-widest hover:bg-slate-800 rounded shadow-sm flex items-center justify-center gap-2 cursor-pointer">
                <Zap className="w-5 h-5" /> Salvar Alterações
            </button>

            {/* Gallery Selector Modal/Drawer */}
            <AnimatePresence>
                {isGalleryOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[80vh] overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 uppercase tracking-widest">Selecionar da Galeria</h3>
                                <button onClick={() => setIsGalleryOpen(false)} className="cursor-pointer"><X className="w-5 h-5 text-slate-400 hover:text-slate-900" /></button>
                            </div>
                            <div className="p-6 overflow-y-auto max-h-[60vh]">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {galleryImages.map((img, idx) => (
                                        <div
                                            key={idx}
                                            className="aspect-[3/4] rounded overflow-hidden cursor-pointer border-2 border-transparent hover:border-[#6d28d9] relative group"
                                            onClick={() => {
                                                setForm({ ...form, [activeField]: img.src });
                                                setIsGalleryOpen(false);
                                            }}
                                        >
                                            <Image src={img.src} fill className="object-cover" alt={img.title} sizes="150px" />
                                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

