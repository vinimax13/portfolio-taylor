'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Upload, X, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { Product, formatCurrency } from '../../data';

const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const FOOTWEAR_SIZES = ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44'];

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        price: '',
        category: 'Roupas',
        subCategory: '',
        brand: '',
        image: '',
        images: [] as string[],
        isAvailable: true,
        sizes: [] as string[]
    });

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products');
            const data = await res.json();
            if (Array.isArray(data)) {
                setProducts(data);
            }
        } catch (error) {
            console.error("Failed to fetch products", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleMainImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAdditionalImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            Array.from(files).forEach(file => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setFormData(prev => ({
                        ...prev,
                        images: [...prev.images, reader.result as string]
                    }));
                };
                reader.readAsDataURL(file);
            });
        }
    };

    const removeMainImage = () => {
        setFormData(prev => ({ ...prev, image: '' }));
    };

    const removeAdditionalImage = (index: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const moveImage = (index: number, direction: 'left' | 'right') => {
        setFormData(prev => {
            const newImages = [...prev.images];
            const newIndex = direction === 'left' ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= newImages.length) return prev;
            [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
            return { ...prev, images: newImages };
        });
    };

    const promoteToMainImage = (index: number) => {
        setFormData(prev => {
            const newMainImage = prev.images[index];
            const newImages = [...prev.images];
            newImages[index] = prev.image; // Move current main to that position
            return { ...prev, image: newMainImage, images: newImages.filter(img => img) };
        });
    };

    const toggleSize = (size: string) => {
        setFormData(prev => {
            const sizes = prev.sizes.includes(size)
                ? prev.sizes.filter(s => s !== size)
                : [...prev.sizes, size];
            return { ...prev, sizes };
        });
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.price) return;

        try {
            const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
            const method = editingProduct ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                fetchProducts();
                setIsFormOpen(false);
                setEditingProduct(null);
                setFormData({ name: '', price: '', category: 'Roupas', subCategory: '', brand: '', image: '', images: [], isAvailable: true, sizes: [] });
            }
        } catch (error) {
            console.error("Failed to save product", error);
        }
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            price: product.price.toString(),
            category: product.category,
            subCategory: product.subCategory || '',
            brand: product.brand || '',
            image: product.image,
            images: product.images || [],
            isAvailable: product.isAvailable ?? true,
            sizes: product.sizes || []
        });
        setIsFormOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este produto?')) return;
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchProducts();
            }
        } catch (error) {
            console.error("Failed to delete product", error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">GERENCIAR PRODUTOS</h2>
                <button
                    onClick={() => {
                        setEditingProduct(null);
                        setFormData({ name: '', price: '', category: 'Roupas', subCategory: '', brand: '', image: '', images: [], isAvailable: true, sizes: [] });
                        setIsFormOpen(!isFormOpen);
                    }}
                    className="bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-4 py-2 rounded flex items-center gap-2 font-bold uppercase tracking-widest text-xs shadow-sm cursor-pointer"
                >
                    <Plus className="w-4 h-4" /> Novo Produto
                </button>
            </div>

            <AnimatePresence>
                {isFormOpen && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <input placeholder="Nome do Produto" className="w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                <div className="flex gap-4">
                                    <input type="number" placeholder="Preço" className="w-1/2 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                                    <select className="w-1/2 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none cursor-pointer" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                                        <option>Roupas</option><option>Tênis</option><option>Acessórios</option>
                                    </select>
                                </div>
                                <input placeholder="Sub-categoria (ex: Hoodies)" className="w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={formData.subCategory} onChange={e => setFormData({ ...formData, subCategory: e.target.value })} />
                                <input placeholder="Marca (ex: Nike, Adidas)" className="w-full bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} />

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700">Tamanhos Disponíveis</label>
                                    <div className="flex flex-wrap gap-2">
                                        {[...APPAREL_SIZES, ...FOOTWEAR_SIZES].map(size => (
                                            <button
                                                key={size}
                                                onClick={() => toggleSize(size)}
                                                className={`px-3 py-1 rounded text-xs font-bold border transition-colors cursor-pointer ${formData.sizes.includes(size)
                                                    ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#6d28d9]'
                                                    }`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="isAvailable"
                                        checked={formData.isAvailable}
                                        onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
                                        className="w-4 h-4 text-[#6d28d9] border-gray-300 rounded focus:ring-[#6d28d9]"
                                    />
                                    <label htmlFor="isAvailable" className="text-sm font-medium text-slate-700">Disponível na Loja</label>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {/* Imagem Principal */}
                                <div>
                                    <label className="text-sm font-medium text-slate-700 mb-2 block">Imagem Principal *</label>
                                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 hover:border-[#6d28d9] transition-colors bg-slate-50">
                                        {formData.image ? (
                                            <div className="relative">
                                                <div className="relative w-full aspect-square max-w-[200px] mx-auto rounded-lg overflow-hidden">
                                                    <Image src={formData.image} alt="Preview" fill className="object-cover" sizes="200px" />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={removeMainImage}
                                                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors cursor-pointer"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <label className="flex flex-col items-center justify-center py-8 cursor-pointer">
                                                <Upload className="w-10 h-10 text-slate-400 mb-2" />
                                                <p className="text-slate-500 text-xs uppercase tracking-widest">Clique para enviar</p>
                                                <input type="file" accept="image/*" className="hidden" onChange={handleMainImageUpload} />
                                            </label>
                                        )}
                                    </div>
                                </div>

                                {/* Imagens Adicionais */}
                                <div>
                                    <label className="text-sm font-medium text-slate-700 mb-2 block">Imagens Adicionais</label>
                                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 hover:border-[#6d28d9] transition-colors bg-slate-50">
                                        {formData.images.length > 0 && (
                                            <div className="grid grid-cols-3 gap-2 mb-4">
                                                {formData.images.map((img, index) => (
                                                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden group border-2 border-transparent hover:border-[#6d28d9] transition-all">
                                                        <Image src={img} alt={`Imagem ${index + 1}`} fill className="object-cover" sizes="100px" />
                                                        {/* Position badge */}
                                                        <div className="absolute top-1 left-1 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                                                            {index + 1}
                                                        </div>
                                                        {/* Remove button */}
                                                        <button
                                                            type="button"
                                                            onClick={() => removeAdditionalImage(index)}
                                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                        {/* Reorder buttons */}
                                                        <div className="absolute bottom-1 left-1 right-1 flex justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                type="button"
                                                                onClick={() => moveImage(index, 'left')}
                                                                disabled={index === 0}
                                                                className="bg-black/70 text-white rounded p-1 hover:bg-black disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                                                title="Mover para esquerda"
                                                            >
                                                                <ChevronLeft className="w-3 h-3" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => promoteToMainImage(index)}
                                                                className="bg-[#6d28d9] text-white rounded px-2 py-1 text-[10px] font-bold hover:bg-[#5b21b6] cursor-pointer"
                                                                title="Tornar imagem principal"
                                                            >
                                                                PRINCIPAL
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => moveImage(index, 'right')}
                                                                disabled={index === formData.images.length - 1}
                                                                className="bg-black/70 text-white rounded p-1 hover:bg-black disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                                                title="Mover para direita"
                                                            >
                                                                <ChevronRight className="w-3 h-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <label className="flex flex-col items-center justify-center py-4 cursor-pointer border border-dashed border-slate-300 rounded-lg hover:border-[#6d28d9] transition-colors">
                                            <Plus className="w-6 h-6 text-slate-400 mb-1" />
                                            <p className="text-slate-500 text-xs uppercase tracking-widest">Adicionar mais fotos</p>
                                            <input type="file" accept="image/*" multiple className="hidden" onChange={handleAdditionalImagesUpload} />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button onClick={handleSubmit} className="w-full mt-6 bg-slate-900 text-white py-3 font-bold uppercase tracking-widest hover:bg-slate-800 rounded shadow-sm cursor-pointer">
                            {editingProduct ? 'Salvar Alterações' : 'Criar Produto'}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {isLoading ? (
                <div className="text-center py-10 text-slate-500">Carregando produtos...</div>
            ) : (
                <div className="space-y-4">
                    {products.map(product => (
                        <div key={product.id} className={`bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-6 group shadow-sm hover:shadow-md transition-shadow ${!product.isAvailable ? 'opacity-60' : ''}`}>
                            <div className="w-16 h-16 bg-slate-100 rounded overflow-hidden flex-shrink-0 relative">
                                <Image src={product.image} fill className="object-cover" alt={product.name} sizes="64px" />
                                {!product.isAvailable && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                        <span className="text-[10px] text-white font-bold uppercase">Indisp.</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm leading-tight mb-1">{product.name}</h4>
                                    <p className="text-xs text-slate-500">{product.brand}</p>
                                </div>
                                <div className="text-sm text-slate-600">
                                    {product.category} / {product.subCategory}
                                    {product.sizes && product.sizes.length > 0 && (
                                        <div className="flex gap-1 mt-1 flex-wrap">
                                            {product.sizes.map(s => (
                                                <span key={s} className="text-[10px] bg-slate-100 px-1 rounded text-slate-500">{s}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="font-mono text-[#6d28d9] font-bold">
                                    {formatCurrency(product.price)}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => handleEdit(product)} className="p-2 text-slate-400 hover:text-[#6d28d9] hover:bg-purple-50 rounded-full transition-colors cursor-pointer" title="Editar">
                                    <Pencil className="w-5 h-5" />
                                </button>
                                <button onClick={() => handleDelete(product.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors cursor-pointer" title="Excluir">
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
