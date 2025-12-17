'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Upload, Users, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';
import { compressImage } from '@/lib/imageUtils';

interface GalleryImage {
    id: string;
    src: string;
    title: string;
    description: string;
}

export default function AdminGalleryPage() {
    const [images, setImages] = useState<GalleryImage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editForm, setEditForm] = useState({ title: '', description: '', src: '' });

    useEffect(() => {
        fetch('/api/gallery')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setImages(data);
                }
            })
            .catch(err => console.error("Failed to fetch gallery images", err))
            .finally(() => setIsLoading(false));
    }, []);



    // ...

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                toast.info("Otimizando imagem...");
                const base64 = await compressImage(file);
                const response = await fetch('/api/gallery', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ src: base64, title: 'Nova Imagem', description: 'Adicione uma descrição...' })
                });

                if (response.ok) {
                    const newImage = await response.json();
                    setImages([newImage, ...images]);
                    toast.success("Imagem adicionada!");
                } else {
                    toast.error("Erro ao salvar imagem.");
                }
            } catch (error) {
                console.error(error);
                toast.error("Erro ao processar imagem.");
            }
        }
    };

    const handleDelete = async (indexToDelete: number) => {
        if (confirm("Tem certeza que deseja excluir esta imagem?")) {
            const imageToDelete = images[indexToDelete];
            try {
                const response = await fetch(`/api/gallery/${imageToDelete.id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    setImages(images.filter((_, idx) => idx !== indexToDelete));
                    toast.success("Imagem removida.");
                } else {
                    toast.error("Erro ao remover imagem.");
                }
            } catch (error) {
                console.error(error);
                toast.error("Erro ao conectar com servidor.");
            }
        }
    };

    const openEdit = (index: number) => {
        setEditingIndex(index);
        setEditForm({ title: images[index].title, description: images[index].description, src: images[index].src });
    };

    const saveEdit = async () => {
        if (editingIndex === null) return;
        const imageToUpdate = images[editingIndex];

        try {
            const response = await fetch(`/api/gallery/${imageToUpdate.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm)
            });

            if (response.ok) {
                const updatedImage = await response.json();
                const newImages = [...images];
                newImages[editingIndex] = updatedImage;
                setImages(newImages);
                setEditingIndex(null);
                toast.success("Detalhes atualizados!");
            } else {
                toast.error("Erro ao atualizar detalhes.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Erro ao conectar com servidor.");
        }
    };

    const handleSaveChanges = () => {
        // Simulate API save
        toast.promise(new Promise(resolve => setTimeout(resolve, 1000)), {
            loading: 'Salvando galeria...',
            success: 'Galeria salva com sucesso!',
            error: 'Erro ao salvar.'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">MANIPULAÇÃO DA GALERIA</h2>
                <button onClick={handleSaveChanges} className="bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-6 py-2 rounded font-bold uppercase tracking-widest text-xs shadow-sm flex items-center gap-2 transition-colors cursor-pointer">
                    <Zap className="w-4 h-4" /> Salvar Alterações
                </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="aspect-[3/4] bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#6d28d9] hover:bg-slate-100 transition-all relative group">
                    <Upload className="w-10 h-10 text-slate-400 mb-4 group-hover:text-[#6d28d9] transition-colors" />
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest group-hover:text-slate-900">Adicionar Foto</p>
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleUpload} />
                </div>

                {isLoading ? (
                    // Skeleton Loading
                    Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="aspect-[3/4] bg-slate-100 rounded-xl animate-pulse flex flex-col overflow-hidden">
                            <div className="flex-1 bg-slate-200" />
                            <div className="h-16 bg-slate-100 p-4 space-y-2">
                                <div className="h-3 bg-slate-200 rounded w-3/4" />
                                <div className="h-2 bg-slate-200 rounded w-1/2" />
                            </div>
                        </div>
                    ))
                ) : (
                    images.map((img, idx) => (
                        <div key={idx} className="relative aspect-[3/4] group shadow-sm rounded-xl overflow-hidden bg-slate-100">
                            <Image src={img.src} fill className="object-cover" alt={`Gallery ${idx}`} sizes="(max-width: 768px) 50vw, 25vw" />

                            {/* Overlay Actions */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                <button
                                    onClick={() => openEdit(idx)}
                                    className="bg-white text-slate-900 px-4 py-2 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-[#6d28d9] hover:text-white transition-colors flex items-center gap-2 cursor-pointer"
                                >
                                    <Users className="w-4 h-4" /> Editar
                                </button>
                                <button
                                    onClick={() => handleDelete(idx)}
                                    className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors cursor-pointer"
                                    title="Excluir"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Info Badge */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform">
                                <p className="text-white text-xs font-bold truncate">{img.title}</p>
                                <p className="text-zinc-300 text-[10px] truncate">{img.description}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Edit Modal */}
            <AnimatePresence>
                {editingIndex !== null && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 uppercase tracking-widest">Editar Detalhes</h3>
                                <button onClick={() => setEditingIndex(null)} className="cursor-pointer"><X className="w-5 h-5 text-slate-400 hover:text-slate-900" /></button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Imagem</label>
                                    <div className="flex items-center gap-4">
                                        <div className="relative w-16 h-16 flex-shrink-0">
                                            <Image src={editForm.src || images[editingIndex].src} alt="Preview" fill className="object-cover rounded border border-slate-200" sizes="64px" />
                                        </div>
                                        <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors">
                                            Trocar Foto
                                            <input type="file" className="hidden" onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    toast.info("Otimizando imagem...");
                                                    const base64 = await compressImage(file);
                                                    setEditForm({ ...editForm, src: base64 });
                                                    toast.success("Imagem otimizada!");
                                                }
                                            }} />
                                        </label>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Título</label>
                                    <input
                                        className="w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9]"
                                        value={editForm.title}
                                        onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Descrição</label>
                                    <textarea
                                        className="w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 outline-none focus:border-[#6d28d9] h-24 resize-none"
                                        value={editForm.description}
                                        onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                                <button onClick={() => setEditingIndex(null)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer">Cancelar</button>
                                <button onClick={saveEdit} className="px-6 py-2 bg-[#6d28d9] text-white font-bold uppercase tracking-widest text-xs rounded hover:bg-[#5b21b6] cursor-pointer">Salvar</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
