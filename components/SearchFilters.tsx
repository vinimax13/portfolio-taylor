'use client';

import React, { useState } from 'react';
import { Filter, X, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchFiltersProps {
    onFilterChange: (filters: FilterState) => void;
    categories: string[];
    brands: string[];
    sizes: string[];
    colors: string[];
}

export interface FilterState {
    category: string;
    brand: string;
    minPrice: number;
    maxPrice: number;
    sizes: string[];
    colors: string[];
}

export default function SearchFilters({
    onFilterChange,
    categories,
    brands,
    sizes,
    colors,
}: SearchFiltersProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [filters, setFilters] = useState<FilterState>({
        category: '',
        brand: '',
        minPrice: 0,
        maxPrice: 10000,
        sizes: [],
        colors: [],
    });

    const handleFilterChange = (newFilters: Partial<FilterState>) => {
        const updated = { ...filters, ...newFilters };
        setFilters(updated);
        onFilterChange(updated);
    };

    const toggleSize = (size: string) => {
        const newSizes = filters.sizes.includes(size)
            ? filters.sizes.filter(s => s !== size)
            : [...filters.sizes, size];
        handleFilterChange({ sizes: newSizes });
    };

    const toggleColor = (color: string) => {
        const newColors = filters.colors.includes(color)
            ? filters.colors.filter(c => c !== color)
            : [...filters.colors, color];
        handleFilterChange({ colors: newColors });
    };

    const clearFilters = () => {
        const cleared = {
            category: '',
            brand: '',
            minPrice: 0,
            maxPrice: 10000,
            sizes: [],
            colors: [],
        };
        setFilters(cleared);
        onFilterChange(cleared);
    };

    const activeFiltersCount = [
        filters.category,
        filters.brand,
        filters.sizes.length,
        filters.colors.length,
    ].filter(Boolean).length;

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 text-white px-4 py-3 text-sm hover:border-[#6d28d9] transition-all relative"
            >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filtros</span>
                {activeFiltersCount > 0 && (
                    <span className="bg-[#6d28d9] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {activeFiltersCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed right-0 top-0 h-full w-full max-w-md bg-zinc-900 border-l border-zinc-800 z-[70] flex flex-col shadow-2xl overflow-y-auto"
                        >
                            <div className="p-6 border-b border-zinc-800 flex justify-between items-center sticky top-0 bg-zinc-900">
                                <h2 className="text-xl font-black tracking-tighter italic">FILTROS</h2>
                                <div className="flex items-center gap-4">
                                    {activeFiltersCount > 0 && (
                                        <button
                                            onClick={clearFilters}
                                            className="text-xs text-[#6d28d9] hover:text-[#8b5cf6] uppercase tracking-widest font-bold"
                                        >
                                            Limpar
                                        </button>
                                    )}
                                    <button onClick={() => setIsOpen(false)} className="cursor-pointer">
                                        <X className="w-6 h-6 hover:text-[#8b5cf6] transition-colors" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 p-6 space-y-8">
                                {/* Category */}
                                <div>
                                    <label className="text-xs font-bold uppercase text-zinc-500 block mb-3">Categoria</label>
                                    <select
                                        value={filters.category}
                                        onChange={(e) => handleFilterChange({ category: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 text-white px-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9]"
                                    >
                                        <option value="">Todas</option>
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Brand */}
                                {brands.length > 0 && (
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-3">Marca</label>
                                        <select
                                            value={filters.brand}
                                            onChange={(e) => handleFilterChange({ brand: e.target.value })}
                                            className="w-full bg-zinc-950 border border-zinc-800 text-white px-4 py-3 text-sm focus:outline-none focus:border-[#6d28d9]"
                                        >
                                            <option value="">Todas</option>
                                            {brands.map(brand => (
                                                <option key={brand} value={brand}>{brand}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {/* Price Range */}
                                <div>
                                    <label className="text-xs font-bold uppercase text-zinc-500 block mb-3">Preço</label>
                                    <div className="space-y-3">
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                placeholder="Mín"
                                                value={filters.minPrice || ''}
                                                onChange={(e) => handleFilterChange({ minPrice: Number(e.target.value) || 0 })}
                                                className="flex-1 bg-zinc-950 border border-zinc-800 text-white px-4 py-2 text-sm focus:outline-none focus:border-[#6d28d9]"
                                            />
                                            <input
                                                type="number"
                                                placeholder="Máx"
                                                value={filters.maxPrice || ''}
                                                onChange={(e) => handleFilterChange({ maxPrice: Number(e.target.value) || 10000 })}
                                                className="flex-1 bg-zinc-950 border border-zinc-800 text-white px-4 py-2 text-sm focus:outline-none focus:border-[#6d28d9]"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Sizes */}
                                {sizes.length > 0 && (
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-3">Tamanhos</label>
                                        <div className="flex flex-wrap gap-2">
                                            {sizes.map(size => (
                                                <button
                                                    key={size}
                                                    onClick={() => toggleSize(size)}
                                                    className={`px-4 py-2 border text-sm font-bold transition-all ${
                                                        filters.sizes.includes(size)
                                                            ? 'bg-white text-black border-white'
                                                            : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-white'
                                                    }`}
                                                >
                                                    {size}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Colors */}
                                {colors.length > 0 && (
                                    <div>
                                        <label className="text-xs font-bold uppercase text-zinc-500 block mb-3">Cores</label>
                                        <div className="flex flex-wrap gap-2">
                                            {colors.map(color => (
                                                <button
                                                    key={color}
                                                    onClick={() => toggleColor(color)}
                                                    className={`px-4 py-2 border text-xs font-bold uppercase transition-all ${
                                                        filters.colors.includes(color)
                                                            ? 'bg-white text-black border-white'
                                                            : 'bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600 hover:text-white'
                                                    }`}
                                                >
                                                    {color}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

