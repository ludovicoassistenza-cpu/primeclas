import React, { useState, useEffect, useMemo } from 'react';
import {
  Wallet, Plus, Trash2, Pencil, Check, X, CalendarClock,
  PiggyBank, AlertTriangle, TrendingUp, TrendingDown, Tag
} from 'lucide-react';

const STORAGE_KEY = 'budget-tracker:v1';

const DEFAULT_CATEGORIES = [
  'Casa', 'Spesa', 'Trasporti', 'Bollette', 'Svago', 'Salute', 'Altro'
];

const todayISO = () => new Date().toISOString().slice(0, 10);

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const emptyForm = {
  id: null,
  description: '',
  amount: '',
  category: DEFAULT_CATEGORIES[0],
  date: todayISO(),
  paid: false,
};

export default function App() {
  const saved = loadState();

  const [monthlyBudget, setMonthlyBudget] = useState(saved?.monthlyBudget ?? 1000);
  const [budgetInput, setBudgetInput] = useState(String(saved?.monthlyBudget ?? 1000));
  const [categoryBudgets, setCategoryBudgets] = useState(
    saved?.categoryBudgets ?? Object.fromEntries(DEFAULT_CATEGORIES.map(c => [c, 0]))
  );
  const [transactions, setTransactions] = useState(saved?.transactions ?? []);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ monthlyBudget, categoryBudgets, transactions })
    );
  }, [monthlyBudget, categoryBudgets, transactions]);

  const currentMonthKey = todayISO().slice(0, 7);

  const monthTransactions = useMemo(
    () => transactions.filter(t => t.date.slice(0, 7) === currentMonthKey),
    [transactions, currentMonthKey]
  );

  const totalSpent = useMemo(
    () => monthTransactions.filter(t => t.paid).reduce((sum, t) => sum + Number(t.amount), 0),
    [monthTransactions]
  );

  const totalPlanned = useMemo(
    () => monthTransactions.filter(t => !t.paid).reduce((sum, t) => sum + Number(t.amount), 0),
    [monthTransactions]
  );

  const remaining = monthlyBudget - totalSpent - totalPlanned;

  const spentByCategory = useMemo(() => {
    const map = {};
    for (const t of monthTransactions) {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    }
    return map;
  }, [monthTransactions]);

  const upcoming = useMemo(
    () => [...transactions]
      .filter(t => !t.paid)
      .sort((a, b) => a.date.localeCompare(b.date)),
    [transactions]
  );

  const history = useMemo(
    () => [...transactions]
      .filter(t => t.paid)
      .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions]
  );

  const handleSaveBudget = () => {
    const value = parseFloat(budgetInput.replace(',', '.'));
    if (!isNaN(value) && value >= 0) setMonthlyBudget(value);
  };

  const handleCategoryBudgetChange = (cat, value) => {
    const num = parseFloat(value.replace(',', '.'));
    setCategoryBudgets(prev => ({ ...prev, [cat]: isNaN(num) ? 0 : num }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = parseFloat(String(form.amount).replace(',', '.'));
    if (!form.description.trim() || isNaN(amount) || amount <= 0 || !form.date) return;

    if (editingId) {
      setTransactions(prev => prev.map(t =>
        t.id === editingId ? { ...t, ...form, amount } : t
      ));
    } else {
      setTransactions(prev => [
        ...prev,
        { ...form, id: crypto.randomUUID(), amount },
      ]);
    }
    resetForm();
  };

  const handleEdit = (t) => {
    setForm({ ...t, amount: String(t.amount) });
    setEditingId(t.id);
  };

  const handleDelete = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    if (editingId === id) resetForm();
  };

  const togglePaid = (id) => {
    setTransactions(prev => prev.map(t =>
      t.id === id ? { ...t, paid: !t.paid } : t
    ));
  };

  const fmt = (n) => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-4 md:p-8">
      <div className="max-w-5xl mx-auto">

        <header className="flex items-center gap-4 mb-8 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl">
          <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-3 rounded-xl shadow-lg shadow-emerald-500/20">
            <Wallet className="text-slate-950" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent uppercase tracking-tight">
              Agenda Spese
            </h1>
            <p className="text-slate-400 text-sm mt-1">Pianifica il budget e tieni traccia delle transazioni in arrivo.</p>
          </div>
        </header>

        {/* Budget overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm font-semibold mb-2">
              <PiggyBank size={16} /> Budget mensile
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                onBlur={handleSaveBudget}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveBudget()}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 w-full font-mono text-lg focus:outline-none focus:border-emerald-500"
              />
              <span className="text-slate-500">€</span>
            </div>
          </div>

          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5">
            <div className="flex items-center gap-2 text-slate-400 text-sm font-semibold mb-2">
              <TrendingDown size={16} /> Speso / Pianificato
            </div>
            <div className="text-2xl font-black font-mono">
              €{fmt(totalSpent)} <span className="text-base text-slate-500">+ €{fmt(totalPlanned)}</span>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 ${remaining < 0 ? 'bg-red-950/40 border-red-700' : 'bg-slate-900 border-slate-800'}`}>
            <div className="flex items-center gap-2 text-slate-400 text-sm font-semibold mb-2">
              <TrendingUp size={16} /> Rimanente
            </div>
            <div className={`text-2xl font-black font-mono ${remaining < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              €{fmt(remaining)}
            </div>
          </div>
        </div>

        {/* Category budgets */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 mb-8">
          <h2 className="flex items-center gap-2 font-bold text-lg mb-4">
            <Tag size={18} /> Budget per categoria
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DEFAULT_CATEGORIES.map(cat => {
              const budget = categoryBudgets[cat] || 0;
              const spent = spentByCategory[cat] || 0;
              const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
              const over = budget > 0 && spent > budget;
              return (
                <div key={cat} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{cat}</span>
                    <input
                      type="text"
                      value={budget}
                      onChange={(e) => handleCategoryBudgetChange(cat, e.target.value)}
                      className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-right font-mono text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${over ? 'bg-red-500' : 'bg-emerald-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="text-xs text-slate-400 mt-1">€{fmt(spent)} / €{fmt(budget)}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Add / edit transaction form */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 mb-8">
          <h2 className="flex items-center gap-2 font-bold text-lg mb-4">
            <Plus size={18} /> {editingId ? 'Modifica transazione' : 'Nuova transazione'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Descrizione"
              value={form.description}
              onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500"
              required
            />
            <input
              type="text"
              placeholder="Importo (€)"
              value={form.amount}
              onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-emerald-500"
              required
            />
            <select
              value={form.category}
              onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              {DEFAULT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500"
              required
            />
            <div className="lg:col-span-5 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.paid}
                  onChange={(e) => setForm(f => ({ ...f, paid: e.target.checked }))}
                  className="accent-emerald-500"
                />
                Già pagata
              </label>
              <div className="flex-1" />
              {editingId && (
                <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-semibold flex items-center gap-1">
                  <X size={16} /> Annulla
                </button>
              )}
              <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-bold flex items-center gap-1">
                <Check size={16} /> {editingId ? 'Salva' : 'Aggiungi'}
              </button>
            </div>
          </form>
        </div>

        {/* Upcoming (agenda) */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden mb-8">
          <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-700/50 flex items-center gap-2 font-bold">
            <CalendarClock size={18} /> Agenda spese da affrontare
          </div>
          <div className="divide-y divide-slate-800/50">
            {upcoming.map(t => (
              <TransactionRow key={t.id} t={t} onEdit={handleEdit} onDelete={handleDelete} onTogglePaid={togglePaid} fmt={fmt} />
            ))}
            {upcoming.length === 0 && (
              <div className="p-10 text-center text-slate-500 flex flex-col items-center">
                <AlertTriangle size={36} className="mb-3 opacity-50" />
                Nessuna spesa pianificata.
              </div>
            )}
          </div>
        </div>

        {/* History */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-700/50 font-bold">
            Storico transazioni pagate
          </div>
          <div className="divide-y divide-slate-800/50">
            {history.map(t => (
              <TransactionRow key={t.id} t={t} onEdit={handleEdit} onDelete={handleDelete} onTogglePaid={togglePaid} fmt={fmt} />
            ))}
            {history.length === 0 && (
              <div className="p-10 text-center text-slate-500">Nessuna transazione pagata.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function TransactionRow({ t, onEdit, onDelete, onTogglePaid, fmt }) {
  return (
    <div className="flex items-center px-6 py-4 hover:bg-slate-800/30 transition-colors group gap-4">
      <button
        onClick={() => onTogglePaid(t.id)}
        title={t.paid ? 'Segna come da pagare' : 'Segna come pagata'}
        className={`shrink-0 w-6 h-6 rounded-full border flex items-center justify-center ${t.paid ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600'}`}
      >
        {t.paid && <Check size={14} className="text-slate-950" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="font-semibold truncate">{t.description}</div>
        <div className="text-xs text-slate-500 flex items-center gap-2">
          <span>{t.date}</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">{t.category}</span>
        </div>
      </div>

      <div className="font-mono font-bold text-lg">€{fmt(Number(t.amount))}</div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(t)} className="p-2 rounded-lg hover:bg-slate-700 text-slate-400">
          <Pencil size={16} />
        </button>
        <button onClick={() => onDelete(t.id)} className="p-2 rounded-lg hover:bg-red-900/50 text-red-400">
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
