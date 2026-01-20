'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingBag, Star, Truck, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Product, formatCurrency } from '@/app/data';
import { useCart } from '@/context/CartContext';
import { CartDrawer } from '@/components/cart/CartDrawer';

export default function ProductDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { addItem, totalItems, setIsCartOpen } = useCart();
    const id = Array.isArray(params.id) ? params.id[0] : params.id;
    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [selectedSize, setSelectedSize] = useState<string>('');
    const [selectedColor, setSelectedColor] = useState<string>('');
    const [quantity, setQuantity] = useState(1);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(`/api/products/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setProduct(data);
                } else {
                    toast.error("Produto não encontrado");
                    router.push('/nitro-repack');
                }
            } catch (error) {
                console.error("Failed to fetch product", error);
                toast.error("Erro ao carregar produto");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchProduct();
        }
    }, [id, router]);

    useEffect(() => {
        if (product) {
            if (product.sizes && product.sizes.length > 0 && !selectedSize) setSelectedSize(product.sizes[0]);
            if (product.colors && product.colors.length > 0 && !selectedColor) setSelectedColor(product.colors[0]);
        }
    }, [product, selectedSize, selectedColor]);

    const handleAddToCart = () => {
        if (!product) return;

        // Validation
        if (product.sizes?.length && !selectedSize) {
            toast.error("Por favor, selecione um tamanho.");
            return;
        }
        if (product.colors?.length && !selectedColor) {
            toast.error("Por favor, selecione uma cor.");
            return;
        }

        addItem({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity,
            image: product.image,
            size: selectedSize || undefined,
            color: selectedColor || undefined,
        });
        toast.success(`${product.name} adicionado ao carrinho!`);
    };

    // Combine main image with additional images for gallery
    const allImages = product ? [product.image, ...(product.images || [])] : [];

    if (isLoading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Carregando...</div>;
    if (!product) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Produto não encontrado</div>;

    // Mock sizes/colors if not in data yet for demonstration
    const sizes = product.sizes || ['S', 'M', 'L', 'XL'];
    const colors = product.colors || ['Black', 'White', 'Purple'];

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white">
            <Navbar cartCount={totalItems} setIsCartOpen={setIsCartOpen} />

            <main className="pt-32 pb-20 container mx-auto px-6">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-zinc-500 hover:text-white mb-8 transition-colors uppercase text-xs tracking-widest font-bold"
                >
                    <ArrowLeft className="w-4 h-4" /> Voltar para Loja
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20">
                    {/* Image Section */}
                    <div className="space-y-4">
                        {/* Main Image */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="relative aspect-[3/4] lg:aspect-square bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800"
                        >
                            <img
                                src={allImages[selectedImageIndex] || product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-4 left-4 bg-black/80 backdrop-blur px-3 py-1 rounded text-xs font-bold uppercase tracking-widest text-white">
                                {product.category}
                            </div>
                            {/* Navigation arrows */}
                            {allImages.length > 1 && (
                                <>
                                    <button
                                        onClick={() => setSelectedImageIndex(prev => prev === 0 ? allImages.length - 1 : prev - 1)}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => setSelectedImageIndex(prev => prev === allImages.length - 1 ? 0 : prev + 1)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </>
                            )}
                            {/* Image counter */}
                            {allImages.length > 1 && (
                                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 px-3 py-1 rounded-full text-xs text-white">
                                    {selectedImageIndex + 1} / {allImages.length}
                                </div>
                            )}
                        </motion.div>

                        {/* Thumbnails */}
                        {allImages.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-2">
                                {allImages.map((img, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImageIndex(index)}
                                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${selectedImageIndex === index
                                            ? 'border-[#6d28d9] ring-2 ring-[#6d28d9]/50'
                                            : 'border-zinc-800 hover:border-zinc-600'
                                            }`}
                                    >
                                        <img
                                            src={img}
                                            alt={`${product.name} - Imagem ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details Section */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col"
                    >
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-[#6d28d9] font-bold tracking-widest text-xs uppercase">{product.brand}</span>
                            <div className="flex items-center gap-1 text-yellow-500 text-xs">
                                <Star className="w-3 h-3 fill-current" />
                                <span className="font-mono">4.9</span>
                                <span className="text-zinc-600 ml-1">(128 reviews)</span>
                            </div>
                        </div>

                        <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter text-white leading-none mb-4">{product.name}</h1>
                        <p className="text-3xl font-mono text-white mb-8 border-b border-zinc-800 pb-8">{formatCurrency(product.price)}</p>

                        <p className="text-zinc-400 font-light leading-relaxed mb-8">
                            {product.description || "Peça exclusiva da coleção. Design urbano com materiais de alta durabilidade. Ideal para o caos da cidade. Acabamento premium e corte moderno."}
                        </p>

                        {/* Selectors */}
                        <div className="space-y-6 mb-8">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Tamanho</span>
                                    <span className="text-xs text-[#6d28d9] underline cursor-pointer">Guia de Medidas</span>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    {sizes.map(size => (
                                        <button
                                            key={size}
                                            onClick={() => setSelectedSize(size)}
                                            className={`w-12 h-12 flex items-center justify-center border text-sm font-bold transition-all ${selectedSize === size
                                                ? 'bg-white text-black border-white'
                                                : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-white'
                                                }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <span className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Cor</span>
                                <div className="flex flex-wrap gap-3">
                                    {colors.map(color => (
                                        <button
                                            key={color}
                                            onClick={() => setSelectedColor(color)}
                                            className={`px-6 py-3 border text-xs font-bold uppercase tracking-widest transition-all ${selectedColor === color
                                                ? 'bg-white text-black border-white'
                                                : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-white'
                                                }`}
                                        >
                                            {color}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4 mb-8">
                            <div className="flex items-center border border-zinc-800 bg-zinc-900/50">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="px-4 py-4 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                                >-</button>
                                <span className="w-12 text-center font-mono">{quantity}</span>
                                <button
                                    onClick={() => setQuantity(quantity + 1)}
                                    className="px-4 py-4 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                                >+</button>
                            </div>
                            <button
                                onClick={handleAddToCart}
                                className="flex-1 bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-black uppercase tracking-widest py-4 text-sm transition-all hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <ShoppingBag className="w-4 h-4" /> Adicionar ao Carrinho
                            </button>
                        </div>

                        {/* Features */}
                        <div className="grid grid-cols-2 gap-4 text-xs text-zinc-500">
                            <div className="flex items-center gap-2">
                                <Truck className="w-4 h-4" />
                                <span>Frete Grátis para todo Brasil</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4" />
                                <span>Garantia de 30 dias</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </main>

            <Footer />
            <CartDrawer />
        </div>
    );
}
