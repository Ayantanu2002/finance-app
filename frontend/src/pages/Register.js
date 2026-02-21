import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { register, loading } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await register(form.name, form.email, form.password);
    if (ok) navigate('/dashboard');
  };

  const pageBg = dark ? 'bg-slate-950' : 'bg-slate-50';
  const cardCls = dark
    ? 'bg-slate-900/80 border border-white/8 backdrop-blur-md'
    : 'bg-white border border-slate-200 shadow-xl';
  const textPrimary = dark ? 'text-white' : 'text-slate-900';
  const textSecondary = dark ? 'text-slate-400' : 'text-slate-500';
  const inputCls = `w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60 transition-all ${dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'}`;

  const fields = [
    { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Your name' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
    { key: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters' },
  ];

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${pageBg}`}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <button onClick={toggle} className={`absolute top-4 right-4 px-3 py-1.5 rounded-lg text-xs border transition-all ${dark ? 'border-white/10 text-slate-400 hover:text-white bg-white/5' : 'border-slate-200 text-slate-500 hover:text-slate-900 bg-white'}`}>
        {dark ? '☀ Light' : '☾ Dark'}
      </button>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className={`text-3xl font-display font-bold ${textPrimary}`}>
            Finance<span className="text-accent">Flow</span>
          </h1>
          <p className={`mt-2 text-sm ${textSecondary}`}>Take control of your finances</p>
        </div>

        <div className={`rounded-2xl p-8 ${cardCls}`}>
          <h2 className={`text-xl font-display font-semibold mb-6 ${textPrimary}`}>Create account</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            {fields.map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className={`block text-sm mb-2 ${textSecondary}`}>{label}</label>
                <input type={type} required minLength={key === 'password' ? 6 : 1}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className={inputCls} placeholder={placeholder} />
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="w-full bg-accent hover:bg-accent-dark text-slate-900 font-semibold py-3 rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-accent/20">
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          <p className={`text-center text-sm mt-6 ${textSecondary}`}>
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
