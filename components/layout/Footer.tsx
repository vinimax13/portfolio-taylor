import React from 'react';
import { Instagram, Twitter } from 'lucide-react';
import { NitroLogo } from './Navbar';

export const Footer = () => (
    <footer className="bg-black border-t border-zinc-900 pt-20 pb-10 z-20 relative">
        <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-8">
                <div className="transform scale-90 origin-left"><NitroLogo /></div>
                <div className="flex gap-8">
                    <Instagram className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer transition-colors" />
                    <Twitter className="w-5 h-5 text-zinc-500 hover:text-white cursor-pointer transition-colors" />
                </div>
            </div>
            <div className="flex flex-col md:flex-row justify-between items-center text-xs text-zinc-700 uppercase tracking-widest gap-4">
                <span>&copy; 2025 Nitro Repack Inc.</span>
                <div className="flex gap-6 items-center md:pr-32">
                    <span>Privacy</span>
                    <span>Terms</span>
                </div>
            </div>
        </div>
    </footer>
);
