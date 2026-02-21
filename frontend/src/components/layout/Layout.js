import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const NavItem = ({ to, icon, label, onClick, dark }) => (
  <NavLink to={to} onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
        isActive
          ? 'bg-accent text-slate-900 shadow-lg shadow-accent/20'
          : dark
            ? 'text-slate-400 hover:text-white hover:bg-white/5'
            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
      }`
    }>
    <span className="text-lg">{icon}</span>
    <span>{label}</span>
  </NavLink>
);

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { to: '/dashboard', icon: '⬡', label: 'Dashboard' },
    { to: '/transactions', icon: '↕', label: 'Transactions' },
    { to: '/budgets', icon: '◎', label: 'Budgets' },
    { to: '/reports', icon: '▦', label: 'Reports' },
    { to: '/settings', icon: '⚙', label: 'Settings' },
  ];

  const sidebarBg = dark ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200';
  const logoBg = dark ? '' : 'text-slate-900';
  const subText = dark ? 'text-slate-500' : 'text-slate-400';
  const userNameCls = dark ? 'text-white' : 'text-slate-900';
  const divider = dark ? 'border-white/5' : 'border-slate-100';
  const toggleBtn = dark
    ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white'
    : 'bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900';

  const Sidebar = ({ mobile }) => (
    <aside className={`flex flex-col h-full border-r ${sidebarBg} ${mobile ? 'w-full' : 'w-64'}`}>
      {/* Logo */}
      <div className={`p-6 border-b ${divider}`}>
        <h1 className={`text-xl font-display font-bold ${logoBg}`}>
          Finance<span className="text-accent">Flow</span>
        </h1>
        <p className={`text-xs mt-1 ${subText}`}>Personal Finance Manager</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <NavItem key={item.to} {...item} dark={dark} onClick={() => setMobileOpen(false)} />
        ))}
      </nav>

      {/* User + controls */}
      <div className={`p-4 border-t ${divider}`}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium truncate ${userNameCls}`}>{user?.name}</p>
            <p className={`text-xs truncate ${subText}`}>{user?.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={toggle}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs transition-all ${toggleBtn}`}>
            {dark ? '☀ Light' : '☾ Dark'}
          </button>
          <button onClick={handleLogout}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs transition-all ${toggleBtn} hover:!bg-red-500/20 hover:!text-red-400`}>
            ⏻ Logout
          </button>
        </div>
      </div>
    </aside>
  );

  const mainBg = dark ? 'bg-slate-950' : 'bg-slate-50';
  const headerBg = dark ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200';

  return (
    <div className={`flex h-screen overflow-hidden ${mainBg}`}>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 z-10">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className={`lg:hidden flex items-center justify-between p-4 border-b ${headerBg}`}>
          <h1 className={`text-lg font-display font-bold ${dark ? '' : 'text-slate-900'}`}>
            Finance<span className="text-accent">Flow</span>
          </h1>
          <button onClick={() => setMobileOpen(true)}
            className={`text-2xl ${dark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}>☰</button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
