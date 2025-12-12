'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Heart, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/app/data';
import Image from 'next/image';

interface WishlistItem {
    id: string;
    productId: string;
    product: {
        id: string;
        name: string;
        price: number;
        image: string;
        category: string;
        brand: string;
    };
    createdAt: string;
}

export default function WishlistPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchWishlist();
        } else {
            router.push('/login');
        }
    }, [user, router]);

    const fetchWishlist = async () => {
        if (!user) return;
        try {
            const res = await fetch(`/api/wishlist?userId=${user.id}`);
            const data = await res.json();
            setWishlist(data);
        } catch (error) {
            console.error('Error fetching wishlist:', error);
            toast.error('Erro ao carregar favoritos');
        } finally {
            setIsLoading(false);
        }
    };

    const removeFromWishlist = async (productId: string) => {
        if (!user) return;
        try {
            await fetch(`/api/wishlist?userId=${user.id}&productId=${productId}`, {
                method: 'DELETE',
            });
            setWishlist(wishlist.filter(item => item.productId !== productId));
            toast.success('Removido dos favoritos');
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            toast.error('Erro ao remover');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-[#6d28d9]" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-black italic tracking-tighter text-white flex items-center gap-3">
                    <Heart className="w-8 h-8 text-red-500 fill-current" />
                    MEUS FAVORITOS
                </h1>
            </div>

            {wishlist.length === 0 ? (
                <div className="text-center py-20 text-zinc-500">
                    <Heart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-xl mb-4">Nenhum produto favoritado ainda</p>
                    <button
                        onClick={() => router.push('/nitro-repack')}
                        className="text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest text-sm font-bold flex items-center gap-2 mx-auto"
                    >
                        Explorar Loja <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {wishlist.map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-zinc-900/50 border border-zinc-800 rounded-lg overflow-hidden hover:border-zinc-700 transition-colors group"
                        >
                            <div className="relative aspect-[3/4] bg-zinc-900 overflow-hidden">
                                <Image
                                    src={item.product.image}
                                    alt={item.product.name}
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute top-4 right-4">
                                    <button
                                        onClick={() => removeFromWishlist(item.productId)}
                                        className="bg-black/80 backdrop-blur p-2 rounded-full hover:bg-red-500/80 transition-colors"
                                    >
                                        <Heart className="w-5 h-5 text-red-500 fill-current" />
                                    </button>
                                </div>
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button
                                        onClick={() => router.push(`/nitro-repack/product/${item.productId}`)}
                                        className="bg-white text-black px-6 py-3 font-black uppercase tracking-widest hover:bg-[#6d28d9] hover:text-white transition-all text-xs"
                                    >
                                        Ver Detalhes
                                    </button>
                                </div>
                            </div>
                            <div className="p-4">
                                <p className="text-xs text-zinc-500 mb-1">{item.product.brand}</p>
                                <h3 className="font-bold text-white text-sm leading-tight mb-2 group-hover:text-[#8b5cf6] transition-colors">
                                    {item.product.name}
                                </h3>
                                <div className="flex justify-between items-center">
                                    <span className="font-mono text-[#6d28d9] font-bold">
                                        {formatCurrency(item.product.price)}
                                    </span>
                                    <button
                                        onClick={() => router.push(`/nitro-repack/product/${item.productId}`)}
                                        className="text-xs text-zinc-500 hover:text-white transition-colors uppercase tracking-widest font-bold flex items-center gap-1"
                                    >
                                        Ver <ArrowRight className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

