'use client';

import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '../../data';

interface Expense {
    id: string;
    name: string;
    amount: number;
    category: string;
    date: string;
}

export default function AdminExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newExpense, setNewExpense] = useState({ name: '', amount: '', category: 'Outros' });
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('Todos');

    const fetchExpenses = async () => {
        try {
            const res = await fetch('/api/expenses');
            const data = await res.json();
            if (Array.isArray(data)) {
                setExpenses(data);
            }
        } catch (error) {
            console.error("Failed to fetch expenses", error);
            toast.error("Erro ao carregar gastos");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, []);

    const addExpense = async () => {
        if (!newExpense.name || !newExpense.amount) return;

        try {
            const res = await fetch('/api/expenses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newExpense,
                    amount: parseFloat(newExpense.amount),
                    date: new Date().toISOString().split('T')[0]
                })
            });

            if (res.ok) {
                const expense = await res.json();
                setExpenses([expense, ...expenses]);
                setNewExpense({ name: '', amount: '', category: 'Outros' });
                toast.success("Gasto adicionado!");
            } else {
                toast.error("Erro ao adicionar gasto");
            }
        } catch (error) {
            console.error("Failed to add expense", error);
            toast.error("Erro ao adicionar gasto");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este gasto?')) return;

        try {
            const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setExpenses(expenses.filter(e => e.id !== id));
                toast.success("Gasto removido!");
            } else {
                toast.error("Erro ao remover gasto");
            }
        } catch (error) {
            console.error("Failed to delete expense", error);
            toast.error("Erro ao remover gasto");
        }
    };

    const filteredExpenses = expenses.filter(expense => {
        const matchesSearch = expense.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'Todos' || expense.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">CONTROLE DE GASTOS</h2>

            <div className="bg-white p-6 rounded-lg border border-slate-200 mb-8 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Adicionar Nova Despesa</h3>
                <div className="flex gap-4">
                    <input placeholder="Descrição do gasto" className="flex-1 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={newExpense.name} onChange={e => setNewExpense({ ...newExpense, name: e.target.value })} />
                    <input type="number" placeholder="Valor" className="w-32 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={newExpense.amount} onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })} />
                    <select className="bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none cursor-pointer" value={newExpense.category} onChange={e => setNewExpense({ ...newExpense, category: e.target.value })}>
                        <option>Matéria Prima</option><option>Marketing</option><option>Serviços</option><option>Outros</option>
                    </select>
                    <button onClick={addExpense} className="bg-slate-900 text-white px-6 font-bold uppercase tracking-widest hover:bg-slate-800 rounded shadow-sm cursor-pointer">
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </div>


            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <input
                    placeholder="Buscar despesa..."
                    className="flex-1 bg-white p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                />
                <select
                    className="bg-white p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none cursor-pointer"
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                >
                    <option value="Todos">Todas as Categorias</option>
                    <option value="Matéria Prima">Matéria Prima</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Serviços">Serviços</option>
                    <option value="Outros">Outros</option>
                </select>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                </div>
            ) : expenses.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                    Nenhum gasto registrado ainda.
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredExpenses.map(expense => (
                        <div key={expense.id} className="flex items-center justify-between bg-white p-4 rounded border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-red-100 rounded-full"><DollarSign className="w-5 h-5 text-red-500" /></div>
                                <div>
                                    <p className="font-bold text-slate-900">{expense.name}</p>
                                    <p className="text-xs text-slate-500">{expense.category} • {expense.date}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <span className="font-mono text-red-500">- {formatCurrency(expense.amount)}</span>
                                <button onClick={() => handleDelete(expense.id)} className="text-slate-400 hover:text-red-500 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div >
    );
}
