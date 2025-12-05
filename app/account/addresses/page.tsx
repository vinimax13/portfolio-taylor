'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Trash2, Edit2, Loader2, X, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface Address {
    id: string;
    name: string;
    street: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
    isDefault: boolean;
}

export default function AddressesPage() {
    const { user } = useAuth();
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        street: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: '',
        zip: '',
        isDefault: false
    });

    useEffect(() => {
        if (user) {
            fetchAddresses();
        }
    }, [user]);

    const fetchAddresses = async () => {
        try {
            const res = await fetch(`/api/user/addresses?userId=${user?.id}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setAddresses(data);
            }
        } catch (error) {
            console.error("Failed to fetch addresses", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOpenModal = (address?: Address) => {
        if (address) {
            setEditingAddress(address);
            setFormData({
                name: address.name,
                street: address.street,
                complement: address.complement || '',
                neighborhood: address.neighborhood,
                city: address.city,
                state: address.state,
                zip: address.zip,
                isDefault: address.isDefault
            });
        } else {
            setEditingAddress(null);
            setFormData({
                name: '',
                street: '',
                complement: '',
                neighborhood: '',
                city: '',
                state: '',
                zip: '',
                isDefault: false
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        try {
            const method = editingAddress ? 'PUT' : 'POST';
            const body = {
                userId: user.id,
                ...formData,
                ...(editingAddress && { id: editingAddress.id })
            };

            const res = await fetch('/api/user/addresses', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                toast.success(editingAddress ? 'Endereço atualizado!' : 'Endereço criado!');
                setIsModalOpen(false);
                fetchAddresses();
            } else {
                toast.error('Erro ao salvar endereço');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este endereço?')) return;

        try {
            const res = await fetch(`/api/user/addresses?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                toast.success('Endereço excluído!');
                fetchAddresses();
            } else {
                toast.error('Erro ao excluir endereço');
            }
        } catch (error) {
            toast.error('Erro de conexão');
        }
    };

    if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-white" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-black italic tracking-tighter text-white">ENDEREÇOS</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-[#6d28d9] hover:bg-[#5b21b6] text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors cursor-pointer"
                >
                    <Plus className="w-4 h-4" /> Novo Endereço
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {addresses.length === 0 && (
                    <div className="col-span-full text-center py-10 text-zinc-500">
                        Nenhum endereço cadastrado.
                    </div>
                )}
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
                            <button
                                onClick={() => handleOpenModal(addr)}
                                className="flex-1 py-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Edit2 className="w-3 h-3" /> Editar
                            </button>
                            <button
                                onClick={() => handleDelete(addr.id)}
                                className="flex-1 py-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-colors flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Trash2 className="w-3 h-3" /> Excluir
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-white">{editingAddress ? 'Editar Endereço' : 'Novo Endereço'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold uppercase text-zinc-500 block mb-1">Nome do Local (ex: Casa)</label>
                                <input
                                    required
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold uppercase text-zinc-500 block mb-1">CEP</label>
                                    <input
                                        required
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                        value={formData.zip}
                                        onChange={e => setFormData({ ...formData, zip: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold uppercase text-zinc-500 block mb-1">Estado</label>
                                    <input
                                        required
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                        value={formData.state}
                                        onChange={e => setFormData({ ...formData, state: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-zinc-500 block mb-1">Cidade</label>
                                <input
                                    required
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                    value={formData.city}
                                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-zinc-500 block mb-1">Bairro</label>
                                <input
                                    required
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                    value={formData.neighborhood}
                                    onChange={e => setFormData({ ...formData, neighborhood: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-zinc-500 block mb-1">Rua/Logradouro</label>
                                <input
                                    required
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                    value={formData.street}
                                    onChange={e => setFormData({ ...formData, street: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-zinc-500 block mb-1">Complemento</label>
                                <input
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:border-[#6d28d9] outline-none"
                                    value={formData.complement}
                                    onChange={e => setFormData({ ...formData, complement: e.target.value })}
                                />
                            </div>

                            <div className="flex items-center gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, isDefault: !formData.isDefault })}
                                    className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${formData.isDefault ? 'bg-[#6d28d9] border-[#6d28d9]' : 'border-zinc-700 bg-zinc-950'}`}
                                >
                                    {formData.isDefault && <Check className="w-3 h-3 text-white" />}
                                </button>
                                <span className="text-sm text-zinc-300">Definir como endereço padrão</span>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-bold uppercase tracking-widest py-4 rounded mt-4 transition-colors cursor-pointer"
                            >
                                Salvar Endereço
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
