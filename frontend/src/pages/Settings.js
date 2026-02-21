import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const CURRENCY_INFO = {
  USD: { name: 'US Dollar',         symbol: '$',  flag: '🇺🇸' },
  EUR: { name: 'Euro',               symbol: '€',  flag: '🇪🇺' },
  GBP: { name: 'British Pound',      symbol: '£',  flag: '🇬🇧' },
  INR: { name: 'Indian Rupee',       symbol: '₹',  flag: '🇮🇳' },
  JPY: { name: 'Japanese Yen',       symbol: '¥',  flag: '🇯🇵' },
  CAD: { name: 'Canadian Dollar',    symbol: 'C$', flag: '🇨🇦' },
  AUD: { name: 'Australian Dollar',  symbol: 'A$', flag: '🇦🇺' },
  CHF: { name: 'Swiss Franc',        symbol: 'Fr', flag: '🇨🇭' },
  CNY: { name: 'Chinese Yuan',       symbol: '¥',  flag: '🇨🇳' },
  SGD: { name: 'Singapore Dollar',   symbol: 'S$', flag: '🇸🇬' },
  AED: { name: 'UAE Dirham',         symbol: 'د.إ',flag: '🇦🇪' },
};

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { dark, toggle } = useTheme();
  const { currency: activeCurrency, fmt } = useCurrency();

  const [form, setForm] = useState({ name: user?.name || '', currency: user?.currency || 'USD' });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put('/auth/profile', form);
      updateUser(data.user);
      toast.success(
        form.currency !== activeCurrency
          ? `Currency set to ${form.currency}! All amounts will show in ${form.currency}.`
          : 'Profile updated!'
      );
    } catch { toast.error('Update failed'); }
    finally { setLoading(false); }
  };

  const cardCls = dark
    ? 'bg-slate-900/60 border border-white/5 backdrop-blur-md'
    : 'bg-white border border-slate-200 shadow-sm';
  const textPrimary = dark ? 'text-white' : 'text-slate-900';
  const textSecondary = dark ? 'text-slate-400' : 'text-slate-500';
  const inputCls = `w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all
    ${dark ? 'bg-slate-800 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`;
  const dividerCls = dark ? 'border-white/5' : 'border-slate-100';

  const selectedInfo = CURRENCY_INFO[form.currency] || { name: form.currency, symbol: form.currency, flag: '💱' };
  const isChanging = form.currency !== activeCurrency;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className={`text-2xl font-display font-bold ${textPrimary}`}>Settings</h2>
        <p className={`text-sm ${textSecondary}`}>Manage your account preferences</p>
      </div>

      {/* Profile card */}
      <div className={`rounded-2xl p-6 ${cardCls}`}>
        <h3 className={`font-display font-semibold mb-5 ${textPrimary}`}>Profile</h3>

        {/* Avatar + info */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center text-accent text-2xl font-display font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className={`font-medium ${textPrimary}`}>{user?.name}</p>
            <p className={`text-sm ${textSecondary}`}>{user?.email}</p>
            <p className="text-xs text-accent mt-0.5">
              {CURRENCY_INFO[activeCurrency]?.flag} Currently using {activeCurrency} · {CURRENCY_INFO[activeCurrency]?.name}
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Name */}
          <div>
            <label className={`block text-sm mb-2 ${textSecondary}`}>Display Name</label>
            <input type="text" required value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className={inputCls} />
          </div>

          {/* Currency */}
          <div>
            <label className={`block text-sm mb-2 ${textSecondary}`}>Default Currency</label>
            <p className={`text-xs mb-3 ${textSecondary}`}>
              This is the currency you use for all transactions. All amounts you enter and see will be in this currency.
            </p>

            {/* Currency grid picker */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
              {Object.entries(CURRENCY_INFO).map(([code, info]) => {
                const isActive = form.currency === code;
                return (
                  <button
                    key={code} type="button"
                    onClick={() => setForm({ ...form, currency: code })}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all ${
                      isActive
                        ? 'border-accent bg-accent/10 text-accent'
                        : dark
                          ? 'border-white/8 bg-white/3 text-slate-300 hover:border-white/20 hover:bg-white/8'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-lg">{info.flag}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold leading-tight">{code}</p>
                      <p className={`text-xs leading-tight truncate ${isActive ? 'text-accent/70' : textSecondary}`}>{info.symbol}</p>
                    </div>
                    {isActive && <span className="ml-auto text-accent text-sm">✓</span>}
                  </button>
                );
              })}
            </div>

            {/* Preview box */}
            <div className={`rounded-xl p-4 border ${isChanging
              ? dark ? 'bg-accent/5 border-accent/25' : 'bg-accent/5 border-accent/25'
              : dark ? 'bg-white/3 border-white/8' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <p className={`text-xs font-medium ${isChanging ? 'text-accent' : textSecondary}`}>
                  {isChanging ? '🔄 Preview after saving' : '✓ Active currency'}
                </p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${isChanging ? 'bg-accent/15 text-accent' : dark ? 'bg-white/8 text-slate-400' : 'bg-slate-200 text-slate-500'}`}>
                  {selectedInfo.flag} {form.currency}
                </span>
              </div>
              <div className={`text-sm border-t pt-3 ${dividerCls}`}>
                <div className="flex justify-between items-center">
                  <span className={textSecondary}>Sample amounts will appear as:</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {[100, 1500, 50000].map(n => (
                    <div key={n} className={`text-center py-2 rounded-lg text-sm font-semibold ${dark ? 'bg-white/5' : 'bg-white'} ${isChanging ? 'text-accent' : textPrimary}`}>
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: form.currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {isChanging && (
              <div className={`mt-3 flex items-start gap-2 text-xs p-3 rounded-xl border ${dark ? 'bg-yellow-500/8 border-yellow-500/20 text-yellow-300' : 'bg-yellow-50 border-yellow-200 text-yellow-700'}`}>
                <span className="mt-0.5">⚠️</span>
                <p>
                  Changing from <strong>{activeCurrency}</strong> to <strong>{form.currency}</strong>.
                  Your existing transaction amounts will now be interpreted as {form.currency}.
                  Only change this if you want to re-enter amounts in a different currency.
                </p>
              </div>
            )}
          </div>

          <button type="submit" disabled={loading}
            className="bg-accent hover:bg-accent-dark text-slate-900 font-semibold px-6 py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 shadow-md shadow-accent/20">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Appearance */}
      <div className={`rounded-2xl p-6 ${cardCls}`}>
        <h3 className={`font-display font-semibold mb-5 ${textPrimary}`}>Appearance</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-medium ${textPrimary}`}>Dark Mode</p>
            <p className={`text-xs ${textSecondary}`}>Toggle between dark and light themes</p>
          </div>
          <button onClick={toggle}
            className={`relative w-12 h-6 rounded-full transition-all duration-300 ${dark ? 'bg-accent' : 'bg-slate-300'}`}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${dark ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
      </div>

      {/* About */}
      <div className={`rounded-2xl p-6 ${cardCls}`}>
        <h3 className={`font-display font-semibold mb-3 ${textPrimary}`}>About FinanceFlow</h3>
        <p className={`text-sm ${textSecondary}`}>Version 1.0.0 · Built with React, Node.js & MongoDB</p>
        <p className={`text-xs mt-2 ${textSecondary}`}>Your data is secured with JWT authentication and bcrypt password hashing.</p>
      </div>
    </div>
  );
}
