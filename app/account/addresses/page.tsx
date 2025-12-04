'use client';

import React from 'react';
import { MapPin, Plus, Trash2, Edit2 } from 'lucide-react';

export default function AddressesPage() {
    const addresses = [
        {
            id: 1,
            name: 'Casa',
            street: 'Rua das Flores, 123',
            complement: 'Apto 402',
            neighborhood: 'Jardim Botânico',
            city: 'Rio de Janeiro',
            state: 'RJ',
            zip: '22460-000',
            isDefault: true
        },
        {
            id: 2,
            name: 'Trabalho',
            street: 'Av. Paulista, 1000',
            complement: 'Sala 1501',
            neighborhood: 'Bela Vista',
            city: 'São Paulo',
            state: 'SP',
            zip: '01310-100',
            isDefault: false
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-black italic tracking-tighter text-white">ENDEREÇOS</h1>
                <button className="bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors">
                    <Plus className="w-4 h-4" /> Novo Endereço
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {addresses.map(addr => (
                    <div key={addr.id} className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 relative group hover:border-zinc-600 transition-colors">
                        {addr.isDefault && (
                            <span className="absolute top-4 right-4 bg-[#6d28d9]/20 text-[#6d28d9] text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded">
                                Padrão
                            </span>
                        )}

                        <div className="flex items-start gap-4 mb-4">
                            <div className="p-3 bg-zinc-800 rounded-full">
                                <MapPin className="w-5 h-5 text-zinc-400" />
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-lg">{addr.name}</h3>
                                <p className="text-zinc-400 text-sm mt-1">{addr.street}, {addr.complement}</p>
                                <p className="text-zinc-400 text-sm">{addr.neighborhood}</p>
                                <p className="text-zinc-400 text-sm">{addr.city} - {addr.state}</p>
                                <p className="text-zinc-500 text-xs mt-2 font-mono">{addr.zip}</p>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-6 pt-6 border-t border-zinc-800">
                            <button className="flex-1 py-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors flex items-center justify-center gap-2">
                                <Edit2 className="w-3 h-3" /> Editar
                            </button>
                            <button className="flex-1 py-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-colors flex items-center justify-center gap-2">
                                <Trash2 className="w-3 h-3" /> Excluir
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
