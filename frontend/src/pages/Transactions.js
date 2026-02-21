import React, { useState, useEffect, useCallback } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';

const DEFAULT_CATEGORIES = ['Food', 'Rent', 'Travel', 'Shopping', 'Bills', 'Salary', 'Healthcare', 'Entertainment'];

const CATEGORY_ICONS = {
  Food: '🍕', Rent: '🏠', Travel: '✈️', Shopping: '🛍️',
  Bills: '📄', Salary: '💰', Healthcare: '🏥', Entertainment: '🎬', Other: '📦'
};

const emptyForm = {
  type: 'expense', amount: '', category: 'Food', note: '', date: new Date().toISOString().split('T')[0]
};

const FormInput = ({ label, dark, ...props }) => (
  <div>
    <label className={`block text-sm mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>{label}</label>
    <input
      {...props}
      className={`w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60 transition-all
        ${dark
          ? 'bg-slate-800 border-white/10 text-white placeholder-slate-500 [color-scheme:dark]'
          : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 [color-scheme:light]'
        }`}
    />
  </div>
);

export default function Transactions() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const { fmt, currency } = useCurrency();

  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ type: '', category: '', startDate: '', endDate: '' });

  const [customCategories, setCustomCategories] = useState(() => {
    try { return JSON.parse(localStorage.getItem('customCategories')) || []; }
    catch { return []; }
  });
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customCatInput, setCustomCatInput] = useState('');

  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories, 'Other'];

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
      const { data } = await API.get('/transactions', { params });
      setTransactions(data.data);
      setTotal(data.total);
      setPages(data.pages);
    } catch { toast.error('Failed to load transactions'); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await API.put(`/transactions/${editing}`, form);
        toast.success('Transaction updated');
      } else {
        await API.post('/transactions', form);
        toast.success('Transaction added');
      }
      setShowForm(false); setEditing(null); setForm(emptyForm);
      setShowCustomInput(false); setCustomCatInput('');
      fetchTransactions();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving transaction'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await API.delete(`/transactions/${id}`);
      toast.success('Deleted');
      fetchTransactions();
    } catch { toast.error('Failed to delete'); }
  };

  const handleEdit = (t) => {
    setForm({ type: t.type, amount: t.amount, category: t.category, note: t.note || '', date: t.date.split('T')[0] });
    setEditing(t._id); setShowForm(true); setShowCustomInput(false);
  };

  const handleAddCustomCategory = () => {
    const trimmed = customCatInput.trim();
    if (!trimmed) { toast.error('Enter a category name'); return; }
    if (allCategories.map(c => c.toLowerCase()).includes(trimmed.toLowerCase())) {
      toast.error('Category already exists'); return;
    }
    const updated = [...customCategories, trimmed];
    setCustomCategories(updated);
    localStorage.setItem('customCategories', JSON.stringify(updated));
    setForm(f => ({ ...f, category: trimmed }));
    setShowCustomInput(false); setCustomCatInput('');
    toast.success(`"${trimmed}" added!`);
  };

  const handleDeleteCustomCategory = (cat) => {
    const updated = customCategories.filter(c => c !== cat);
    setCustomCategories(updated);
    localStorage.setItem('customCategories', JSON.stringify(updated));
    if (form.category === cat) setForm(f => ({ ...f, category: 'Food' }));
    toast.success(`"${cat}" removed`);
  };

  const cardCls = dark ? 'bg-slate-900/60 border border-white/5 backdrop-blur-md' : 'bg-white border border-slate-200 shadow-sm';
  const textPrimary = dark ? 'text-white' : 'text-slate-900';
  const textSecondary = dark ? 'text-slate-400' : 'text-slate-500';
  const rowHover = dark ? 'hover:bg-white/3' : 'hover:bg-slate-50';
  const dividerCls = dark ? 'border-white/5' : 'border-slate-100';
  const selectCls = `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all ${dark ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`;
  const dateInputCls = `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all ${dark ? 'bg-slate-800 border-white/10 text-white [color-scheme:dark]' : 'bg-white border-slate-200 text-slate-900 [color-scheme:light]'}`;
  const filterSelectCls = `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none transition-all ${dark ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-display font-bold ${textPrimary}`}>Transactions</h2>
          <p className={`text-sm ${textSecondary}`}>{total} total records</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); setForm(emptyForm); setShowCustomInput(false); }}
          className="bg-accent hover:bg-accent-dark text-slate-900 font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-accent/20"
        >
          + Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className={`rounded-2xl p-4 ${cardCls}`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className={`block text-sm mb-1 ${textSecondary}`}>Type</label>
            <select value={filters.type} onChange={e => { setFilters({ ...filters, type: e.target.value }); setPage(1); }} className={filterSelectCls}>
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div>
            <label className={`block text-sm mb-1 ${textSecondary}`}>Category</label>
            <select value={filters.category} onChange={e => { setFilters({ ...filters, category: e.target.value }); setPage(1); }} className={filterSelectCls}>
              <option value="">All Categories</option>
              {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={`block text-sm mb-1 ${textSecondary}`}>From</label>
            <input type="date" value={filters.startDate} onChange={e => { setFilters({ ...filters, startDate: e.target.value }); setPage(1); }} className={dateInputCls} />
          </div>
          <div>
            <label className={`block text-sm mb-1 ${textSecondary}`}>To</label>
            <input type="date" value={filters.endDate} onChange={e => { setFilters({ ...filters, endDate: e.target.value }); setPage(1); }} className={dateInputCls} />
          </div>
        </div>
        {Object.values(filters).some(Boolean) && (
          <button onClick={() => setFilters({ type: '', category: '', startDate: '', endDate: '' })} className="mt-3 text-xs text-accent hover:underline">Clear filters</button>
        )}
      </div>

      {/* Transaction list */}
      <div className={`rounded-2xl overflow-hidden ${cardCls}`}>
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : transactions.length === 0 ? (
          <div className={`text-center py-16 ${textSecondary}`}><p className="text-4xl mb-3">📊</p><p>No transactions found</p></div>
        ) : (
          <div>
            {transactions.map((t, i) => (
              <div key={t._id} className={`flex items-center gap-4 p-4 transition-all ${rowHover} ${i > 0 ? `border-t ${dividerCls}` : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${dark ? 'bg-white/5' : 'bg-slate-100'}`}>
                  {CATEGORY_ICONS[t.category] || '🏷️'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${textPrimary}`}>{t.category}</p>
                  <p className={`text-xs ${textSecondary}`}>{t.note || 'No note'} · {new Date(t.date).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  {/* fmt() converts from USD to user currency with live rate */}
                  <p className={`font-semibold text-sm ${t.type === 'income' ? 'text-accent' : 'text-red-400'}`}>
                    {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${t.type === 'income' ? 'bg-accent/10 text-accent' : 'bg-red-500/10 text-red-400'}`}>
                    {t.type}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(t)} className={`text-sm transition-colors ${dark ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-700'}`}>✎</button>
                  <button onClick={() => handleDelete(t._id)} className="text-slate-500 hover:text-red-400 text-sm transition-colors">✕</button>
                </div>
              </div>
            ))}
            {pages > 1 && (
              <div className={`flex items-center justify-center gap-3 p-4 border-t ${dividerCls}`}>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-all disabled:opacity-40 ${dark ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>←</button>
                <span className={`text-sm ${textSecondary}`}>Page {page} of {pages}</span>
                <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-all disabled:opacity-40 ${dark ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}>→</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => { setShowForm(false); setShowCustomInput(false); }} />
          <div className={`relative rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto ${dark ? 'bg-slate-900 border border-white/10' : 'bg-white border border-slate-200 shadow-2xl'}`}>
            <h3 className={`text-lg font-display font-semibold mb-5 ${textPrimary}`}>
              {editing ? 'Edit Transaction' : 'New Transaction'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2">
                {['expense', 'income'].map(type => (
                  <button key={type} type="button"
                    onClick={() => setForm(f => ({ ...f, type }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all capitalize ${
                      form.type === type
                        ? type === 'income' ? 'bg-accent text-slate-900' : 'bg-red-500 text-white'
                        : dark ? 'bg-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}>{type}</button>
                ))}
              </div>

              {/* Amount — entered in user's current currency */}
              <div>
                <FormInput
                  label="Amount" type="number" step="0.01" min="0.01" required dark={dark}
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  placeholder="0.00"
                />
              </div>

              {/* Category */}
              <div>
                <label className={`block text-sm mb-1 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Category</label>
                <select
                  value={showCustomInput ? '__custom__' : form.category}
                  onChange={e => {
                    if (e.target.value === '__custom__') { setShowCustomInput(true); setCustomCatInput(''); }
                    else { setShowCustomInput(false); setForm(f => ({ ...f, category: e.target.value })); }
                  }}
                  className={selectCls}
                >
                  {allCategories.map(c => (
                    <option key={c} value={c}>{CATEGORY_ICONS[c] || '🏷️'} {c}</option>
                  ))}
                  <option value="__custom__">➕ Add New Category...</option>
                </select>

                {showCustomInput && (
                  <div className="mt-2 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text" value={customCatInput}
                        onChange={e => setCustomCatInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustomCategory(); } }}
                        placeholder="e.g. Gym, Freelance, Pet care..."
                        autoFocus maxLength={30}
                        className={`flex-1 border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 ${dark ? 'bg-slate-800 border-white/10 text-white placeholder-slate-500' : 'bg-white border-slate-200 text-slate-900'}`}
                      />
                      <button type="button" onClick={handleAddCustomCategory}
                        className="px-4 py-2 bg-accent text-slate-900 rounded-xl text-sm font-semibold">Add</button>
                      <button type="button" onClick={() => { setShowCustomInput(false); setForm(f => ({ ...f, category: 'Food' })); }}
                        className={`px-3 py-2 rounded-xl text-sm ${dark ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>✕</button>
                    </div>
                    <p className={`text-xs ${textSecondary}`}>Press Enter or click Add to save</p>
                  </div>
                )}

                {customCategories.length > 0 && !showCustomInput && (
                  <div className="mt-2">
                    <p className={`text-xs mb-1.5 ${textSecondary}`}>Your custom categories:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {customCategories.map(cat => (
                        <span key={cat} className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ${dark ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                          🏷️ {cat}
                          <button type="button" onClick={() => handleDeleteCustomCategory(cat)}
                            className="text-slate-500 hover:text-red-400 transition-colors ml-0.5">×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <FormInput label="Date" type="date" required dark={dark}
                value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />

              <FormInput label="Note (optional)" type="text" dark={dark}
                value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                placeholder="Add a note..." />

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setShowCustomInput(false); }}
                  className={`flex-1 py-2.5 rounded-xl text-sm transition-all ${dark ? 'text-slate-400 bg-white/5 hover:bg-white/10' : 'text-slate-600 bg-slate-100 hover:bg-slate-200'}`}>
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-accent hover:bg-accent-dark text-slate-900 transition-all">
                  {editing ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
