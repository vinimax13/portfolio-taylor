'use client';

import React, { useState } from 'react';
import { DollarSign, Plus, Trash2 } from 'lucide-react';
import { INITIAL_EXPENSES, formatCurrency } from '../../data';

export default function AdminExpensesPage() {
    const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
    const [newExpense, setNewExpense] = useState({ name: '', amount: '', category: 'Outros' });
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('Todos');

    const addExpense = () => {
        if (!newExpense.name || !newExpense.amount) return;
        const expense = {
            id: Date.now(),
            ...newExpense,
            amount: parseFloat(newExpense.amount),
            date: new Date().toISOString().split('T')[0]
        };
        setExpenses([...expenses, expense]);
        setNewExpense({ name: '', amount: '', category: 'Outros' });
    };

    const handleDelete = (id: number) => {
        setExpenses(expenses.filter(e => e.id !== id));
    };

    const filteredExpenses = expenses.filter(expense => {
        const matchesSearch = expense.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === 'Todos' || expense.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">CONTROLE DE GASTOS</h2>

            <div className="bg-white p-6 rounded-xl border border-slate-200 mb-8 shadow-sm">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Adicionar Nova Despesa</h3>
                <div className="flex gap-4">
                    <input placeholder="Descrição do gasto" className="flex-1 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={newExpense.name} onChange={e => setNewExpense({ ...newExpense, name: e.target.value })} />
                    <input type="number" placeholder="Valor" className="w-32 bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={newExpense.amount} onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })} />
                    <select className="bg-slate-50 p-3 rounded border border-slate-200 text-slate-900 focus:ring-2 focus:ring-[#6d28d9]/20 outline-none" value={newExpense.category} onChange={e => setNewExpense({ ...newExpense, category: e.target.value })}>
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

            <div className="space-y-3">
                {filteredExpenses.map(expense => (
                    <div key={expense.id} className="flex items-center justify-between bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 group">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-red-50 to-red-100 rounded-xl group-hover:scale-110 transition-transform duration-200"><DollarSign className="w-5 h-5 text-red-600" /></div>
                            <div>
                                <p className="font-bold text-slate-900">{expense.name}</p>
                                <p className="text-xs text-slate-500">{expense.category} • {expense.date}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <span className="text-red-600 font-bold text-base">- {formatCurrency(expense.amount)}</span>
                            <button onClick={() => handleDelete(expense.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 cursor-pointer hover:scale-110"><Trash2 className="w-5 h-5" /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div >
    );
}
