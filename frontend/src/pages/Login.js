import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { login, loading } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await login(form.email, form.password);
    if (ok) navigate('/dashboard');
  };

  const pageBg = dark ? 'bg-slate-950' : 'bg-slate-50';
  const cardCls = dark
    ? 'bg-slate-900/80 border border-white/8 backdrop-blur-md'
    : 'bg-white border border-slate-200 shadow-xl';
  const textPrimary = dark ? 'text-white' : 'text-slate-900';
  const textSecondary = dark ? 'text-slate-400' : 'text-slate-500';
  const inputCls = `w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60 transition-all ${dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`;
  const labelCls = `block text-sm mb-2 ${textSecondary}`;

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${pageBg}`}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      {/* Theme toggle */}
      <button onClick={toggle} className={`absolute top-4 right-4 px-3 py-1.5 rounded-lg text-xs border transition-all ${dark ? 'border-white/10 text-slate-400 hover:text-white bg-white/5' : 'border-slate-200 text-slate-500 hover:text-slate-900 bg-white'}`}>
        {dark ? '☀ Light' : '☾ Dark'}
      </button>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className={`text-3xl font-display font-bold ${textPrimary}`}>
            Finance<span className="text-accent">Flow</span>
          </h1>
          <p className={`mt-2 text-sm ${textSecondary}`}>Your personal finance companion</p>
        </div>

        <div className={`rounded-2xl p-8 ${cardCls}`}>
          <h2 className={`text-xl font-display font-semibold mb-6 ${textPrimary}`}>Welcome back</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className={labelCls}>Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className={inputCls} placeholder="you@example.com" />
            </div>
            <div>
              <label className={labelCls}>Password</label>
              <input type="password" required value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className={inputCls} placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-accent hover:bg-accent-dark text-slate-900 font-semibold py-3 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-lg shadow-accent/20">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className={`text-center text-sm mt-6 ${textSecondary}`}>
            No account?{' '}
            <Link to="/register" className="text-accent hover:underline font-medium">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
