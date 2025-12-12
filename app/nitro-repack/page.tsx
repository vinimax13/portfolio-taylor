'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Zap, X } from 'lucide-react';
import Image from 'next/image';

import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Product, formatCurrency } from '@/app/data';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import dynamic from 'next/dynamic';
import type { FilterState } from '@/components/SearchFilters';

// Lazy load SearchFilters (only loads when drawer opens)
const SearchFilters = dynamic(() => import('@/components/SearchFilters'), {
    loading: () => (
        <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 text-white px-4 py-3 text-sm">
            <div className="w-4 h-4 bg-zinc-800 rounded animate-pulse" />
            <div className="h-4 w-16 bg-zinc-800 rounded animate-pulse" />
        </div>
    ),
    ssr: false,
});

const ShopSection = ({ products, onProductClick, isLoading }: { products: Product[], onProductClick: (product: Product) => void, isLoading: boolean }) => {
    const [filter, setFilter] = useState('Todos');
    const [sort, setSort] = useState('featured');
    const [search, setSearch] = useState('');
    const [advancedFilters, setAdvancedFilters] = useState<FilterState>({
        category: '',
        brand: '',
        minPrice: 0,
        maxPrice: 10000,
        sizes: [],
        colors: [],
    });

    // Extract unique values for filters
    const categories = Array.from(new Set(products.map(p => p.category)));
    const brands = Array.from(new Set(products.map(p => p.brand)));
    const allSizes = Array.from(new Set(products.flatMap(p => p.sizes || [])));
    const allColors = Array.from(new Set(products.flatMap(p => p.colors || [])));

    const filteredProducts = useMemo(() => {
        let result = products;
        
        // Basic category filter
        if (filter !== 'Todos') {
            result = result.filter(p => p.category === filter);
        }
        
        // Advanced filters
        if (advancedFilters.category) {
            result = result.filter(p => p.category === advancedFilters.category);
        }
        if (advancedFilters.brand) {
            result = result.filter(p => p.brand === advancedFilters.brand);
        }
        if (advancedFilters.minPrice > 0) {
            result = result.filter(p => p.price >= advancedFilters.minPrice);
        }
        if (advancedFilters.maxPrice < 10000) {
            result = result.filter(p => p.price <= advancedFilters.maxPrice);
        }
        if (advancedFilters.sizes.length > 0) {
            result = result.filter(p => 
                p.sizes?.some(size => advancedFilters.sizes.includes(size))
            );
        }
        if (advancedFilters.colors.length > 0) {
            result = result.filter(p => 
                p.colors?.some(color => advancedFilters.colors.includes(color))
            );
        }
        
        // Search
        if (search) {
            result = result.filter(p => 
                p.name.toLowerCase().includes(search.toLowerCase()) ||
                p.brand.toLowerCase().includes(search.toLowerCase()) ||
                p.category.toLowerCase().includes(search.toLowerCase())
            );
        }
        
        // Sort
        return [...result].sort((a, b) => {
            if (sort === 'price-asc') return a.price - b.price;
            if (sort === 'price-desc') return b.price - a.price;
            if (sort === 'name') return a.name.localeCompare(b.name);
            return 0;
        });
    }, [products, filter, sort, search, advancedFilters]);

    return (
        <section className="py-24 px-6 bg-zinc-950 min-h-screen z-20 relative pt-32">
            <div className="container mx-auto">
                <div className="flex flex-col lg:flex-row justify-between items-end mb-16 border-b border-white/10 pb-8 gap-8">
                    <div>
                        <h2 className="text-5xl md:text-7xl font-black tracking-tighter italic mb-2 text-white select-none">LOJA</h2>
                        <p className="text-zinc-400 font-light tracking-wide">Selecionados para a sobrevivência urbana.</p>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 w-full lg:w-auto">
                        <div className="relative group flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-[#8b5cf6] transition-colors" />
                            <input
                                type="text"
                                placeholder="Buscar produtos, marcas..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="bg-zinc-900/50 border border-zinc-800 text-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9] w-full md:w-64 transition-all"
                            />
                        </div>
                        <div className="flex gap-2">
                            <SearchFilters
                                onFilterChange={setAdvancedFilters}
                                categories={categories}
                                brands={brands}
                                sizes={allSizes}
                                colors={allColors}
                            />
                            <div className="relative">
                                <select
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    className="bg-zinc-900/50 border border-zinc-800 text-white pl-4 pr-10 py-3 text-sm focus:outline-none focus:border-[#6d28d9] appearance-none cursor-pointer w-full md:w-40"
                                >
                                    <option value="featured">Destaques</option>
                                    <option value="price-asc">Menor Preço</option>
                                    <option value="price-desc">Maior Preço</option>
                                    <option value="name">Nome A-Z</option>
                                </select>
                                <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex gap-2 mb-12 overflow-x-auto pb-4 scrollbar-hide">
                    {['Todos', 'Roupas', 'Tênis', 'Acessórios'].map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat)}
                            className={`text-xs font-bold uppercase tracking-widest px-6 py-3 border transition-all whitespace-nowrap cursor-pointer ${filter === cat
                                ? 'bg-white text-black border-white'
                                : 'text-zinc-500 hover:text-white border-zinc-800 hover:border-zinc-600 bg-transparent'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12 min-h-[400px]">
                    {isLoading ? (
                        // Skeleton loaders
                        Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="aspect-[3/4] bg-zinc-900 rounded mb-4" />
                                <div className="h-4 bg-zinc-900 rounded mb-2" />
                                <div className="h-3 bg-zinc-900 rounded w-2/3" />
                            </div>
                        ))
                    ) : (
                        <AnimatePresence mode='popLayout'>
                            {filteredProducts.length > 0 ? (
                            filteredProducts.map((product) => (
                                <motion.div
                                    layout
                                    key={product.id}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3 }}
                                    className="group cursor-pointer"
                                    onClick={() => onProductClick(product)}
                                >
                                    <div className="relative aspect-[3/4] bg-zinc-900 overflow-hidden mb-4 border border-zinc-800 group-hover:border-[#6d28d9] transition-colors">
                                        <Image
                                            src={product.image}
                                            alt={product.name}
                                            fill
                                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                            loading="lazy"
                                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                                            quality={75}
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onProductClick(product);
                                                }}
                                                className="bg-white text-black px-8 py-4 font-black uppercase tracking-widest hover:bg-[#6d28d9] hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 text-xs cursor-pointer"
                                            >
                                                Ver Detalhes
                                            </button>
                                        </div>
                                        <div className="absolute top-0 left-0 p-3 flex flex-col gap-2">
                                            {product.brand === 'Nitro' && <div className="bg-black/90 backdrop-blur p-2"><Zap className="w-4 h-4 text-[#6d28d9] fill-current" /></div>}
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <h3 className="text-white font-bold tracking-tight text-sm leading-tight group-hover:text-[#8b5cf6] transition-colors">{product.name}</h3>
                                        <div className="flex justify-between items-baseline">
                                            <p className="text-zinc-500 text-xs">{product.subCategory}</p>
                                            <span className="text-white font-mono text-sm">{formatCurrency(product.price)}</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="col-span-full flex flex-col items-center justify-center py-20 text-zinc-500">
                                <Search className="w-12 h-12 mb-4 opacity-50" />
                                <p>Nenhum produto encontrado.</p>
                                <button onClick={() => { setFilter('Todos'); setSearch(''); }} className="mt-4 text-[#8b5cf6] underline cursor-pointer">Limpar filtros</button>
                            </div>
                            )}
                        </AnimatePresence>
                    )}
                </div>
            </div>
        </section>
    );
};

const CartDrawer = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const { cart, removeFromCart, getTotal, updateQuantity } = useCart();
    const router = useRouter();
    const total = getTotal();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" />
                    <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed right-0 top-0 h-full w-full max-w-md bg-zinc-900 border-l border-zinc-800 z-[70] flex flex-col shadow-2xl">
                        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                            <h2 className="text-xl font-black tracking-tighter italic">SEU CARRINHO</h2>
                            <button onClick={onClose} className="cursor-pointer"><X className="w-6 h-6 hover:text-[#8b5cf6] transition-colors" /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {cart.length === 0 ? (
                                <div className="text-center text-zinc-500 mt-10"><p>Seu carrinho está vazio.</p></div>
                            ) : (
                                cart.map((item, index) => (
                                    <motion.div layout key={`${item.id}-${index}`} className="flex gap-4 bg-zinc-950/50 p-3 rounded-lg border border-zinc-800">
                                        <div className="relative w-20 h-20 flex-shrink-0">
                                            <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover rounded" />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div>
                                                <h3 className="font-bold text-sm leading-tight">{item.name}</h3>
                                                <p className="text-xs text-zinc-400 mt-1">{item.category}</p>
                                                {(item.selectedSize || item.selectedColor) && (
                                                    <p className="text-xs text-zinc-500 mt-1">
                                                        {item.selectedSize} {item.selectedColor}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex justify-between items-center mt-2">
                                                <div className="flex items-center gap-2 border border-zinc-800 bg-zinc-900/50">
                                                    <button
                                                        onClick={() => updateQuantity(index, item.quantity - 1)}
                                                        className="px-2 py-1 text-zinc-400 hover:text-white transition-colors text-sm"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="px-2 text-sm font-mono">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(index, item.quantity + 1)}
                                                        className="px-2 py-1 text-zinc-400 hover:text-white transition-colors text-sm"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className="font-mono text-[#8b5cf6]">{formatCurrency(item.price * item.quantity)}</span>
                                                    <button onClick={() => removeFromCart(index)} className="text-xs text-zinc-500 hover:text-red-500 transition-colors underline cursor-pointer">Remover</button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                        <div className="p-6 border-t border-zinc-800 bg-zinc-950">
                            <div className="flex justify-between items-center mb-4 text-xl font-bold"><span>TOTAL</span><span>{formatCurrency(total)}</span></div>
                            <button
                                onClick={() => {
                                    if (cart.length > 0) {
                                        onClose();
                                        router.push('/checkout');
                                    }
                                }}
                                disabled={cart.length === 0}
                                className="w-full bg-[#6d28d9] hover:bg-[#5b21b6] disabled:bg-zinc-800 disabled:cursor-not-allowed text-white font-bold py-4 rounded-none uppercase tracking-widest transition-all cursor-pointer"
                            >
                                Finalizar Compra
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default function NitroRepackPage() {
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const { getItemCount } = useCart();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch('/api/products');
                const data = await res.json();
                if (Array.isArray(data)) {
                    // Filter out unavailable products for the customer view
                    setProducts(data.filter(p => p.isAvailable !== false));
                }
            } catch (error) {
                console.error("Failed to fetch products", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const handleProductClick = (product: Product) => {
        router.push(`/nitro-repack/product/${product.id}`);
    };

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-[#6d28d9] selection:text-white overflow-x-hidden">
            <Navbar cartCount={getItemCount()} setIsCartOpen={setIsCartOpen} />

            <main>
                <ShopSection products={products} onProductClick={handleProductClick} isLoading={isLoading} />
            </main>

            <Footer />
            <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
        </div>
    );
}
