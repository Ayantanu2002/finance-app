import React, { useState, useEffect } from 'react';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale,
  LinearScale, PointElement, LineElement, Filler
} from 'chart.js';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Filler);

const CATEGORY_COLORS = {
  Food:          '#f43f5e',  // red
  Rent:          '#8b5cf6',  // purple
  Travel:        '#3b82f6',  // blue
  Shopping:      '#f59e0b',  // amber
  Bills:         '#ef4444',  // dark red
  Salary:        '#22d3a0',  // green
  Healthcare:    '#06b6d4',  // cyan
  Entertainment: '#ec4899',  // pink
  Other:         '#94a3b8',  // slate grey — clearly different from all others
};

// Distinct color pool for custom user-created categories
const CUSTOM_COLOR_POOL = [
  '#a78bfa', '#34d399', '#fb923c', '#60a5fa',
  '#f472b6', '#4ade80', '#facc15', '#38bdf8',
  '#c084fc', '#2dd4bf'
];

// Returns a consistent color — named categories get fixed colors, custom ones get pool colors
const getColor = (cat) => {
  if (CATEGORY_COLORS[cat]) return CATEGORY_COLORS[cat];
  const idx = Math.abs(
    cat.split('').reduce((h, c) => ((h << 5) - h) + c.charCodeAt(0), 0)
  ) % CUSTOM_COLOR_POOL.length;
  return CUSTOM_COLOR_POOL[idx];
};

export default function Dashboard() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const { fmt } = useCurrency();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/transactions/dashboard').then(({ data }) => {
      setStats(data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const cardCls = dark
    ? 'bg-slate-900/60 border border-white/5 backdrop-blur-md'
    : 'bg-white border border-slate-200 shadow-sm';
  const textPrimary = dark ? 'text-white' : 'text-slate-900';
  const textSecondary = dark ? 'text-slate-400' : 'text-slate-500';
  const gridLine = dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
  const tickColor = dark ? '#94a3b8' : '#64748b';

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  // ✅ FIX: Sort ONCE into a stable array — both pie chart and breakdown use this SAME sorted list
  const sortedCategories = Object.keys(stats?.categoryBreakdown || {})
    .sort((a, b) => stats.categoryBreakdown[b] - stats.categoryBreakdown[a]);

  // Pie chart uses same sorted order — colors now always match breakdown bars
  const pieData = {
    labels: sortedCategories,
    datasets: [{
      data: sortedCategories.map(c => stats.categoryBreakdown[c]),
      backgroundColor: sortedCategories.map(c => getColor(c)),
      borderWidth: 0,
      hoverOffset: 8
    }]
  };

  const lineData = {
    labels: stats?.trend?.map(t => t.month) || [],
    datasets: [
      {
        label: 'Income',
        data: stats?.trend?.map(t => t.income) || [],
        borderColor: '#22d3a0', backgroundColor: 'rgba(34,211,160,0.08)',
        fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#22d3a0'
      },
      {
        label: 'Expenses',
        data: stats?.trend?.map(t => t.expenses) || [],
        borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,0.08)',
        fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#f43f5e'
      }
    ]
  };

  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: tickColor, font: { size: 12 } } } },
    scales: {
      x: { grid: { color: gridLine }, ticks: { color: tickColor } },
      y: { grid: { color: gridLine }, ticks: { color: tickColor } }
    }
  };

  const statCards = [
    { label: 'Total Balance',    value: fmt(stats?.totalBalance),    icon: '◈', bg: 'bg-accent/10',    color: 'text-accent'    },
    { label: 'Monthly Income',   value: fmt(stats?.monthlyIncome),   icon: '↑', bg: 'bg-green-500/10', color: 'text-green-500' },
    { label: 'Monthly Expenses', value: fmt(stats?.monthlyExpenses), icon: '↓', bg: 'bg-red-500/10',   color: 'text-red-400'   },
    { label: 'Savings',          value: fmt(stats?.savings),         icon: '◆', bg: 'bg-blue-500/10',  color: 'text-blue-400'  },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className={`text-2xl font-display font-bold ${textPrimary}`}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className={`text-sm mt-1 ${textSecondary}`}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon, bg, color }) => (
          <div key={label} className={`rounded-2xl p-6 ${cardCls}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg mb-4 ${bg} ${color}`}>{icon}</div>
            <p className={`text-sm mb-1 ${textSecondary}`}>{label}</p>
            <p className={`text-xl font-display font-bold ${textPrimary}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className={`rounded-2xl p-6 lg:col-span-2 ${cardCls}`}>
          <h3 className={`font-display font-semibold mb-6 ${textPrimary}`}>6-Month Trend</h3>
          <div className="h-56">
            {stats?.trend?.length
              ? <Line data={lineData} options={chartOpts} />
              : <div className={`h-full flex items-center justify-center text-sm ${textSecondary}`}>No data yet</div>}
          </div>
        </div>

        <div className={`rounded-2xl p-6 ${cardCls}`}>
          <h3 className={`font-display font-semibold mb-6 ${textPrimary}`}>Spending by Category</h3>
          <div className="h-56">
            {sortedCategories.length
              ? <Pie data={pieData} options={{
                  responsive: true, maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom', labels: { color: tickColor, font: { size: 11 }, boxWidth: 10 } } }
                }} />
              : <div className={`h-full flex items-center justify-center text-sm ${textSecondary}`}>No expenses this month</div>}
          </div>
        </div>
      </div>

      {/* Category breakdown bars — same order and same colors as pie chart */}
      {sortedCategories.length > 0 && (
        <div className={`rounded-2xl p-6 ${cardCls}`}>
          <h3 className={`font-display font-semibold mb-4 ${textPrimary}`}>Category Breakdown</h3>
          <div className="space-y-3">
            {sortedCategories.map((cat, idx) => {
              const amount = stats.categoryBreakdown[cat];
              const pct = stats.monthlyExpenses > 0 ? (amount / stats.monthlyExpenses) * 100 : 0;
              const color = getColor(cat);
              return (
                <div key={cat}>
                  <div className="flex justify-between text-sm mb-1">
                    <div className="flex items-center gap-2">
                      {/* Color dot matches pie chart slice */}
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                      <span className={textSecondary}>{cat}</span>
                    </div>
                    <span className={textSecondary}>{fmt(amount)} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${dark ? 'bg-white/5' : 'bg-slate-100'}`}>
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}