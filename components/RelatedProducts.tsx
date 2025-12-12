'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Product, formatCurrency } from '@/app/data';

interface RelatedProductsProps {
    productId: string;
    currentProductName?: string;
}

export default function RelatedProducts({ productId, currentProductName }: RelatedProductsProps) {
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchRelatedProducts();
    }, [productId]);

    const fetchRelatedProducts = async () => {
        try {
            const res = await fetch(`/api/products/${productId}/related`);
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching related products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[#6d28d9]" />
            </div>
        );
    }

    if (products.length === 0) {
        return null;
    }

    return (
        <div className="mt-12 border-t border-zinc-800 pt-8">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-black italic tracking-tighter">Você também pode gostar</h3>
                <button
                    onClick={() => router.push('/nitro-repack')}
                    className="text-xs text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest font-bold flex items-center gap-1"
                >
                    Ver Tudo <ArrowRight className="w-3 h-3" />
                </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {products.map((product) => (
                    <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -4 }}
                        onClick={() => router.push(`/nitro-repack/product/${product.id}`)}
                        className="group cursor-pointer"
                    >
                        <div className="relative aspect-[3/4] bg-zinc-900 overflow-hidden mb-4 border border-zinc-800 group-hover:border-[#6d28d9] transition-colors">
                            <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="(max-width: 768px) 50vw, 25vw"
                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm leading-tight group-hover:text-[#8b5cf6] transition-colors mb-1">
                                {product.name}
                            </h4>
                            <p className="text-xs text-zinc-500 mb-1">{product.brand}</p>
                            <p className="font-mono text-[#6d28d9] font-bold text-sm">
                                {formatCurrency(product.price)}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

