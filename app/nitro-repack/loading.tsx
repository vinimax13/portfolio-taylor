import React from 'react';

export default function Loading() {
    return (
        <div className="min-h-screen bg-black flex items-center justify-center z-50">
            <div className="flex flex-col items-center gap-6">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-[#6d28d9] rounded-full animate-spin"></div>
                </div>
                <div className="text-center space-y-2">
                    <p className="text-white font-black tracking-[0.2em] text-xl">NITRO</p>
                    <p className="text-zinc-500 text-xs font-mono tracking-widest animate-pulse">CARREGANDO SISTEMA...</p>
                </div>
            </div>
        </div>
    );
}
