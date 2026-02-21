import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function Reports() {
  const { dark } = useTheme();
  const { fmt, currency } = useCurrency();
  const [mode, setMode] = useState('monthly');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = mode === 'monthly' ? { month, year } : { year };
      const { data } = await API.get(`/reports/${mode}`, { params });
      setReport(data.data);
    } catch { toast.error('Failed to load report'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReport(); }, [mode, month, year]);

  const exportCSV = async () => {
    try {
      const startDate = mode === 'monthly' ? new Date(year, month-1, 1).toISOString() : new Date(year, 0, 1).toISOString();
      const endDate = mode === 'monthly' ? new Date(year, month, 0).toISOString() : new Date(year, 11, 31).toISOString();
      const response = await API.get('/reports/export/csv', { params: { startDate, endDate }, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a'); a.href = url; a.download = `transactions_${currency}.csv`; a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV downloaded!');
    } catch { toast.error('Export failed'); }
  };

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const cardCls = dark ? 'bg-slate-900/60 border border-white/5 backdrop-blur-md' : 'bg-white border border-slate-200 shadow-sm';
  const textPrimary = dark ? 'text-white' : 'text-slate-900';
  const textSecondary = dark ? 'text-slate-400' : 'text-slate-500';
  const selectCls = `border rounded-xl px-3 py-2 text-sm focus:outline-none ${dark ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`;
  const dividerCls = dark ? 'border-white/5' : 'border-slate-100';
  const rowHover = dark ? 'hover:bg-white/3' : 'hover:bg-slate-50';
  const gridLine = dark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
  const tickColor = dark ? '#94a3b8' : '#64748b';

  const barData = report?.monthly ? {
    labels: report.monthly.map(m => m.month.slice(0,3)),
    datasets: [
      { label: 'Income', data: report.monthly.map(m => m.income), backgroundColor: 'rgba(34,211,160,0.7)', borderRadius: 6 },
      { label: 'Expenses', data: report.monthly.map(m => m.expenses), backgroundColor: 'rgba(244,63,94,0.7)', borderRadius: 6 }
    ]
  } : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className={`text-2xl font-display font-bold ${textPrimary}`}>Reports</h2>
          <p className={`text-sm ${textSecondary}`}>Financial insights & analytics</p>
        </div>
        <button onClick={exportCSV}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${dark ? 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10' : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'}`}>
          ⬇ Export CSV
        </button>
      </div>

      {/* Controls */}
      <div className={`rounded-2xl p-4 flex flex-wrap items-center gap-3 ${cardCls}`}>
        <div className={`flex gap-1 p-1 rounded-xl ${dark ? 'bg-white/5' : 'bg-slate-100'}`}>
          {['monthly', 'yearly'].map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${mode === m ? 'bg-accent text-slate-900' : textSecondary}`}>{m}</button>
          ))}
        </div>
        {mode === 'monthly' && (
          <select value={month} onChange={e => setMonth(Number(e.target.value))} className={selectCls}>
            {months.map((m, i) => <option key={m} value={i+1}>{m}</option>)}
          </select>
        )}
        <select value={year} onChange={e => setYear(Number(e.target.value))} className={selectCls}>
          {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : report && (
        <>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Income', value: fmt(report.income || report.totalIncome), color: 'text-accent' },
              { label: 'Total Expenses', value: fmt(report.expenses || report.totalExpenses), color: 'text-red-400' },
              { label: 'Net Savings', value: fmt(report.savings), color: report.savings >= 0 ? 'text-blue-400' : 'text-red-400' }
            ].map(card => (
              <div key={card.label} className={`rounded-2xl p-5 ${cardCls}`}>
                <p className={`text-xs mb-2 ${textSecondary}`}>{card.label}</p>
                <p className={`text-xl font-display font-bold ${card.color}`}>{card.value}</p>
              </div>
            ))}
          </div>

          {mode === 'yearly' && barData && (
            <div className={`rounded-2xl p-6 ${cardCls}`}>
              <h3 className={`font-display font-semibold mb-4 ${textPrimary}`}>Monthly Breakdown {year}</h3>
              <div className="h-64">
                <Bar data={barData} options={{
                  responsive: true, maintainAspectRatio: false,
                  plugins: { legend: { labels: { color: tickColor } } },
                  scales: {
                    x: { grid: { color: gridLine }, ticks: { color: tickColor } },
                    y: { grid: { color: gridLine }, ticks: { color: tickColor } }
                  }
                }} />
              </div>
            </div>
          )}

          {mode === 'monthly' && report.categoryBreakdown && Object.keys(report.categoryBreakdown).length > 0 && (
            <div className={`rounded-2xl p-6 ${cardCls}`}>
              <h3 className={`font-display font-semibold mb-4 ${textPrimary}`}>Spending by Category</h3>
              <div className="space-y-3">
                {Object.entries(report.categoryBreakdown).sort(([,a],[,b]) => b-a).map(([cat, amount]) => {
                  const pct = report.expenses > 0 ? (amount / report.expenses) * 100 : 0;
                  return (
                    <div key={cat} className="flex items-center gap-4">
                      <div className={`w-24 text-sm truncate ${textSecondary}`}>{cat}</div>
                      <div className={`flex-1 h-2 rounded-full overflow-hidden ${dark ? 'bg-white/5' : 'bg-slate-100'}`}>
                        <div className="h-full bg-accent/60 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className={`text-sm w-28 text-right ${textPrimary}`}>{fmt(amount)}</div>
                      <div className={`text-xs w-10 text-right ${textSecondary}`}>{pct.toFixed(0)}%</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {mode === 'monthly' && report.transactions?.length > 0 && (
            <div className={`rounded-2xl overflow-hidden ${cardCls}`}>
              <div className={`p-5 border-b ${dividerCls}`}>
                <h3 className={`font-display font-semibold ${textPrimary}`}>All Transactions</h3>
              </div>
              {report.transactions.map((t, i) => (
                <div key={t._id} className={`flex items-center gap-4 px-5 py-3 ${rowHover} ${i > 0 ? `border-t ${dividerCls}` : ''}`}>
                  <div className="flex-1">
                    <p className={`text-sm ${textPrimary}`}>{t.category}</p>
                    <p className={`text-xs ${textSecondary}`}>{t.note || 'No note'} · {new Date(t.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-sm font-medium ${t.type === 'income' ? 'text-accent' : 'text-red-400'}`}>
                    {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
