import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  PiggyBank, 
  ArrowRightLeft, 
  Database, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  Save, 
  Download,
  Upload
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

import { Transaction, Budget, AppView } from './types';
import { MOCK_TRANSACTIONS, MOCK_BUDGETS, INITIAL_CATEGORIES, CSV_HEADER_TRANSACTIONS } from './constants';
import { exportTransactionsToCSV, exportBudgetsToCSV, parseTransactionsCSV, parseBudgetsCSV } from './services/dataService';
import { getFinancialAdvice } from './services/geminiService';
import { Card, Button, Input, Select } from './components/ui';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const App: React.FC = () => {
  // State
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [budgets, setBudgets] = useState<Budget[]>(MOCK_BUDGETS);
  
  // AI State
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Derived State (Summary)
  const summary = useMemo(() => {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const balance = totalIncome - totalExpense;

    const expensesByCategory: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
    });

    return { totalIncome, totalExpense, balance, expensesByCategory };
  }, [transactions]);

  // Chart Data Preparation
  const budgetVsActualData = useMemo(() => {
    return budgets.map(b => ({
      name: b.category,
      Budget: b.limit,
      Speso: summary.expensesByCategory[b.category] || 0
    }));
  }, [budgets, summary]);

  const pieData = useMemo(() => {
    return Object.keys(summary.expensesByCategory).map((cat, index) => ({
      name: cat,
      value: summary.expensesByCategory[cat]
    }));
  }, [summary]);

  // Handlers
  const handleAddTransaction = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTx: Transaction = {
      id: Date.now().toString(),
      description: formData.get('description') as string,
      amount: parseFloat(formData.get('amount') as string),
      category: formData.get('category') as string,
      date: formData.get('date') as string,
      type: formData.get('type') as 'income' | 'expense'
    };
    setTransactions([newTx, ...transactions]);
    (e.target as HTMLFormElement).reset();
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const handleUpdateBudget = (category: string, newLimit: number) => {
    const existing = budgets.find(b => b.category === category);
    if (existing) {
      setBudgets(budgets.map(b => b.category === category ? { ...b, limit: newLimit } : b));
    } else {
      setBudgets([...budgets, { category, limit: newLimit }]);
    }
  };

  const handleGetAiAdvice = async () => {
    setLoadingAi(true);
    try {
      const advice = await getFinancialAdvice(transactions, budgets);
      setAiAdvice(advice || "Impossibile ottenere consigli al momento.");
    } catch (error) {
      console.error(error);
      setAiAdvice("Errore nella comunicazione con l'assistente AI. Verifica la tua API Key.");
    } finally {
      setLoadingAi(false);
    }
  };

  // Views
  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">Entrate Totali</p>
              <h2 className="text-2xl font-bold text-emerald-600">€{summary.totalIncome.toFixed(2)}</h2>
            </div>
            <div className="p-3 bg-emerald-100 rounded-full text-emerald-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">Uscite Totali</p>
              <h2 className="text-2xl font-bold text-red-600">€{summary.totalExpense.toFixed(2)}</h2>
            </div>
            <div className="p-3 bg-red-100 rounded-full text-red-600">
              <TrendingDown size={24} />
            </div>
          </div>
        </Card>
        <Card className="border-l-4 border-l-indigo-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">Saldo Attuale</p>
              <h2 className={`text-2xl font-bold ${summary.balance >= 0 ? 'text-indigo-600' : 'text-red-600'}`}>
                €{summary.balance.toFixed(2)}
              </h2>
            </div>
            <div className="p-3 bg-indigo-100 rounded-full text-indigo-600">
              <Wallet size={24} />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Budget vs Actuals" className="min-h-[350px]">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={budgetVsActualData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" fontSize={12} stroke="#64748b" />
              <YAxis fontSize={12} stroke="#64748b" />
              <Tooltip 
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend />
              <Bar dataKey="Budget" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Speso" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Ripartizione Spese" className="min-h-[350px]">
           <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );

  const renderTransactions = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card title="Nuova Transazione">
        <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
          <Input type="date" name="date" label="Data" required defaultValue={new Date().toISOString().split('T')[0]} className="md:col-span-1" />
          <Input type="text" name="description" label="Descrizione" placeholder="Es. Spesa" required className="md:col-span-2" />
          <Input type="number" step="0.01" name="amount" label="Importo (€)" placeholder="0.00" required className="md:col-span-1" />
          <Select name="category" label="Categoria" className="md:col-span-1">
            {INITIAL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select name="type" label="Tipo" className="md:col-span-1">
            <option value="expense">Uscita</option>
            <option value="income">Entrata</option>
          </Select>
          <div className="md:col-span-6 flex justify-end mt-2">
             <Button type="submit">
                <Plus size={18} /> Aggiungi
             </Button>
          </div>
        </form>
      </Card>

      <Card title="Ultime Transazioni">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Data</th>
                <th className="px-6 py-3">Descrizione</th>
                <th className="px-6 py-3">Categoria</th>
                <th className="px-6 py-3 text-right">Importo</th>
                <th className="px-6 py-3 text-center">Azioni</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{t.date}</td>
                  <td className="px-6 py-4">{t.description}</td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-semibold">
                      {t.category}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-right font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {t.type === 'income' ? '+' : '-'}€{t.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => handleDeleteTransaction(t.id)} className="text-red-400 hover:text-red-600 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-slate-400">
                    Nessuna transazione registrata
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );

  const renderBudget = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((budget) => {
          const spent = summary.expensesByCategory[budget.category] || 0;
          const percentage = Math.min(100, (spent / budget.limit) * 100);
          const isOver = spent > budget.limit;

          return (
            <Card key={budget.category} className="relative overflow-hidden">
               <div className="flex justify-between items-start mb-4">
                 <div>
                   <h3 className="text-lg font-bold text-slate-800">{budget.category}</h3>
                   <p className="text-sm text-slate-500">Mensile</p>
                 </div>
                 <div className="bg-slate-100 p-2 rounded-lg">
                   <PiggyBank size={20} className="text-indigo-600"/>
                 </div>
               </div>
               
               <div className="mb-2 flex justify-between items-end">
                 <span className={`text-2xl font-bold ${isOver ? 'text-red-600' : 'text-slate-700'}`}>
                   €{spent.toFixed(0)}
                 </span>
                 <span className="text-sm text-slate-400 mb-1">
                   / €{budget.limit}
                 </span>
               </div>

               <div className="w-full bg-slate-100 rounded-full h-2.5 mb-4">
                  <div 
                    className={`h-2.5 rounded-full transition-all duration-500 ${isOver ? 'bg-red-500' : 'bg-indigo-500'}`} 
                    style={{ width: `${percentage}%` }}
                  ></div>
               </div>

               <div className="pt-4 border-t border-slate-100 mt-2">
                 <label className="text-xs font-semibold text-slate-500 uppercase">Modifica Limite</label>
                 <div className="flex gap-2 mt-1">
                   <Input 
                      type="number" 
                      defaultValue={budget.limit} 
                      onBlur={(e) => handleUpdateBudget(budget.category, parseFloat(e.target.value))}
                      className="h-8 py-1 text-sm"
                   />
                 </div>
               </div>
            </Card>
          );
        })}
        
        {/* Card to add new budget category if needed (simplified logic for now just shows categories without budget) */}
        {INITIAL_CATEGORIES.filter(c => !budgets.find(b => b.category === c)).map(cat => (
           <Card key={cat} className="flex flex-col items-center justify-center text-center border-dashed border-2 border-slate-200 bg-slate-50/50">
             <h3 className="font-semibold text-slate-600 mb-2">{cat}</h3>
             <Button variant="secondary" onClick={() => handleUpdateBudget(cat, 100)}>
               Imposta Budget
             </Button>
           </Card>
        ))}
      </div>
    </div>
  );

  const renderDataSync = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <Card title="Esporta Dati (Backup)" className="border-indigo-100">
        <p className="text-slate-600 mb-4 text-sm">
          Copia questi dati e salvali in un file <code>.csv</code> o incollali in un file di Google Drive per il backup.
          Il formato è separato da punto e virgola per massima compatibilità.
        </p>
        <div className="grid gap-6">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Transazioni (CSV)</label>
            <textarea 
              readOnly 
              className="w-full h-32 p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
              value={exportTransactionsToCSV(transactions)}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Budget (CSV)</label>
            <textarea 
              readOnly 
              className="w-full h-24 p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none"
              value={exportBudgetsToCSV(budgets)}
            />
          </div>
        </div>
      </Card>

      <Card title="Importa Dati" className="border-indigo-100">
        <p className="text-slate-600 mb-4 text-sm">
          Incolla qui i dati CSV (separati da punto e virgola) per ripristinare o caricare i tuoi dati.
        </p>
        <div className="grid gap-6">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Incolla Transazioni CSV</label>
            <textarea 
              id="import-transactions"
              placeholder={CSV_HEADER_TRANSACTIONS + "\n..."}
              className="w-full h-32 p-3 text-xs font-mono bg-white border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
            />
            <Button 
              className="mt-2" 
              variant="secondary"
              onClick={() => {
                const el = document.getElementById('import-transactions') as HTMLTextAreaElement;
                if(el.value) {
                  try {
                    const parsed = parseTransactionsCSV(el.value);
                    setTransactions(parsed);
                    alert(`Importate ${parsed.length} transazioni con successo!`);
                  } catch(e) { alert('Errore formato CSV'); }
                }
              }}
            >
              <Upload size={16}/> Carica Transazioni
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );

  const renderAiAdvisor = () => (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Card className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-none shadow-xl">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
            <Sparkles size={28} className="text-yellow-300" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Assistente Finanziario AI</h2>
            <p className="text-indigo-100">Analisi intelligente del tuo budget familiare</p>
          </div>
        </div>
        <p className="mb-6 text-indigo-50 leading-relaxed">
          Usa l'intelligenza artificiale per analizzare le tue spese recenti, confrontarle con i budget e ricevere consigli personalizzati su come risparmiare meglio.
        </p>
        <Button 
          onClick={handleGetAiAdvice} 
          disabled={loadingAi}
          className="bg-white text-indigo-700 hover:bg-indigo-50 border-none w-full md:w-auto shadow-lg"
        >
          {loadingAi ? 'Analisi in corso...' : 'Chiedi Analisi Completa'}
        </Button>
      </Card>

      {aiAdvice && (
        <Card title="Il Tuo Report" className="border-t-4 border-t-indigo-500">
          <div className="prose prose-slate max-w-none text-slate-700">
            {/* Simple markdown rendering replacement since we don't have a markdown lib */}
            {aiAdvice.split('\n').map((line, i) => {
              if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold mb-2 text-slate-800">{line.replace('# ', '')}</h1>
              if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-bold mt-4 mb-2 text-slate-800">{line.replace('## ', '')}</h2>
              if (line.startsWith('- ')) return <li key={i} className="ml-4 list-disc mb-1">{line.replace('- ', '')}</li>
              if (line.trim() === '') return <br key={i}/>
              return <p key={i} className="mb-2">{line}</p>
            })}
          </div>
        </Card>
      )}
    </div>
  );

  // Main Render
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col sticky top-0 md:h-screen z-10">
        <div className="p-6 border-b border-slate-100 flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
            FB
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">FamigliaBudget</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavItem 
            active={activeView === AppView.DASHBOARD} 
            onClick={() => setActiveView(AppView.DASHBOARD)} 
            icon={<LayoutDashboard size={20} />} 
            label="Panoramica" 
          />
          <NavItem 
            active={activeView === AppView.TRANSACTIONS} 
            onClick={() => setActiveView(AppView.TRANSACTIONS)} 
            icon={<ArrowRightLeft size={20} />} 
            label="Transazioni" 
          />
          <NavItem 
            active={activeView === AppView.BUDGET} 
            onClick={() => setActiveView(AppView.BUDGET)} 
            icon={<PiggyBank size={20} />} 
            label="Budget" 
          />
          <NavItem 
            active={activeView === AppView.AI_ADVISOR} 
            onClick={() => setActiveView(AppView.AI_ADVISOR)} 
            icon={<Sparkles size={20} />} 
            label="Assistente AI" 
          />
           <div className="pt-4 mt-4 border-t border-slate-100">
            <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Impostazioni</h3>
            <NavItem 
              active={activeView === AppView.DATA_SYNC} 
              onClick={() => setActiveView(AppView.DATA_SYNC)} 
              icon={<Database size={20} />} 
              label="Gestione Dati" 
            />
          </div>
        </nav>
        
        <div className="p-4 border-t border-slate-100">
           <div className="bg-indigo-50 rounded-xl p-4">
             <p className="text-xs text-indigo-600 font-semibold mb-1">Saldo Totale</p>
             <p className="text-xl font-bold text-indigo-900">€{summary.balance.toFixed(2)}</p>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <header className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">
            {activeView === AppView.DASHBOARD && 'Panoramica Finanziaria'}
            {activeView === AppView.TRANSACTIONS && 'Gestione Transazioni'}
            {activeView === AppView.BUDGET && 'Pianificazione Budget'}
            {activeView === AppView.DATA_SYNC && 'Backup e Ripristino'}
            {activeView === AppView.AI_ADVISOR && 'Consulenza Intelligente'}
          </h2>
          <p className="text-slate-500">
             {activeView === AppView.DASHBOARD && 'Benvenuto nel tuo centro di controllo finanziario.'}
             {activeView === AppView.TRANSACTIONS && 'Aggiungi e monitora le spese quotidiane.'}
             {activeView === AppView.BUDGET && 'Imposta limiti mensili per ogni categoria.'}
             {activeView === AppView.DATA_SYNC && 'Esporta i tuoi dati per Google Drive o Excel.'}
             {activeView === AppView.AI_ADVISOR && 'Ottieni suggerimenti personalizzati con Gemini.'}
          </p>
        </header>

        {activeView === AppView.DASHBOARD && renderDashboard()}
        {activeView === AppView.TRANSACTIONS && renderTransactions()}
        {activeView === AppView.BUDGET && renderBudget()}
        {activeView === AppView.DATA_SYNC && renderDataSync()}
        {activeView === AppView.AI_ADVISOR && renderAiAdvisor()}
      </main>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      active 
      ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <span className={active ? 'text-indigo-600' : 'text-slate-400'}>{icon}</span>
    {label}
  </button>
);

export default App;