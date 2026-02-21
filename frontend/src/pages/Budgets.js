import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';

const CATEGORIES = ['Food', 'Rent', 'Travel', 'Shopping', 'Bills', 'Healthcare', 'Entertainment', 'Other'];
const CATEGORY_ICONS = { Food:'🍕',Rent:'🏠',Travel:'✈️',Shopping:'🛍️',Bills:'📄',Healthcare:'🏥',Entertainment:'🎬',Other:'📦' };

export default function Budgets() {
  const { dark } = useTheme();
  const { fmt, currency } = useCurrency();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [editingCat, setEditingCat] = useState(null);
  const [editAmount, setEditAmount] = useState('');

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/budgets', { params: { month, year } });
      setBudgets(data.data);
    } catch { toast.error('Failed to load budgets'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBudgets(); }, [month, year]);

  const handleSave = async (category) => {
    if (!editAmount || isNaN(editAmount) || editAmount <= 0) { toast.error('Enter a valid amount'); return; }
    try {
      await API.post('/budgets', { category, amount: Number(editAmount), month, year });
      toast.success('Budget saved');
      setEditingCat(null); setEditAmount('');
      fetchBudgets();
    } catch { toast.error('Failed to save budget'); }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/budgets/${id}`);
      toast.success('Budget removed');
      fetchBudgets();
    } catch { toast.error('Failed to remove budget'); }
  };

  const budgetMap = {};
  budgets.forEach(b => { budgetMap[b.category] = b; });
  const exceeded = budgets.filter(b => b.exceeded);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const textPrimary = dark ? 'text-white' : 'text-slate-900';
  const textSecondary = dark ? 'text-slate-400' : 'text-slate-500';
  const selectCls = `border rounded-xl px-3 py-2 text-sm focus:outline-none ${dark ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`;
  const inputCls = `flex-1 border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 ${dark ? 'bg-slate-800 border-white/10 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900'}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className={`text-2xl font-display font-bold ${textPrimary}`}>Budgets</h2>
          <p className={`text-sm ${textSecondary}`}>Set monthly spending limits per category</p>
        </div>
        <div className="flex gap-2">
          <select value={month} onChange={e => setMonth(Number(e.target.value))} className={selectCls}>
            {months.map((m, i) => <option key={m} value={i+1}>{m}</option>)}
          </select>
          <select value={year} onChange={e => setYear(Number(e.target.value))} className={selectCls}>
            {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {exceeded.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4">
          <p className="text-red-400 font-medium text-sm">⚠ Budget Exceeded</p>
          <p className="text-red-400/80 text-xs mt-1">
            {exceeded.map(b => b.category).join(', ')} {exceeded.length === 1 ? 'has' : 'have'} exceeded budget limits.
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : CATEGORIES.map(cat => {
          const budget = budgetMap[cat];
          const spent = budget?.spent || 0;
          const limit = budget?.amount || 0;
          const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
          const isOver = budget?.exceeded;
          const isEditing = editingCat === cat;
          const cardCls = dark
            ? `bg-slate-900/60 border backdrop-blur-md ${isOver ? 'border-red-500/40' : 'border-white/5'}`
            : `bg-white border shadow-sm ${isOver ? 'border-red-300' : 'border-slate-200'}`;

          return (
            <div key={cat} className={`rounded-2xl p-5 ${cardCls}`}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
                <div className="flex-1">
                  <p className={`font-medium ${textPrimary}`}>{cat}</p>
                  {budget
                    ? <p className={`text-xs ${isOver ? 'text-red-400' : textSecondary}`}>
                        {fmt(spent)} of {fmt(limit)} spent
                        {isOver && ' · Over by ' + fmt(spent - limit)}
                      </p>
                    : <p className={`text-xs ${textSecondary}`}>No budget set</p>
                  }
                </div>
                {budget && (
                  <button onClick={() => handleDelete(budget._id)} className="text-slate-400 hover:text-red-400 text-sm">✕</button>
                )}
              </div>

              {budget && (
                <div className="mb-4">
                  <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-white/5' : 'bg-slate-100'}`}>
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: isOver ? '#f43f5e' : pct > 80 ? '#f59e0b' : '#22d3a0' }} />
                  </div>
                  <div className={`flex justify-between text-xs mt-1 ${textSecondary}`}>
                    <span>{pct.toFixed(0)}% used</span>
                    <span>{fmt(Math.max(0, limit - spent))} left</span>
                  </div>
                </div>
              )}

              {isEditing ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input type="number" min="1" step="0.01" value={editAmount}
                      onChange={e => setEditAmount(e.target.value)}
                      placeholder="Budget amount"
                      className={inputCls} autoFocus
                    />
                    <button onClick={() => handleSave(cat)} className="px-4 py-2 bg-accent text-slate-900 rounded-xl text-sm font-semibold">Save</button>
                    <button onClick={() => setEditingCat(null)} className={`px-3 py-2 rounded-xl text-sm ${dark ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>✕</button>
                  </div>
                  
                </div>
              ) : (
                <button onClick={() => { setEditingCat(cat); setEditAmount(limit || ''); }}
                  className={`w-full py-2 rounded-xl text-sm transition-all ${dark ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900'}`}>
                  {budget ? 'Edit Budget' : 'Set Budget'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
