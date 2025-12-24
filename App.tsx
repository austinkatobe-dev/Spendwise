
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Expense, Category, Budget, UserSettings, AppState, RecurringExpense, Frequency } from './types';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, DEFAULT_BUDGET } from './constants';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import Settings from './components/Settings';
import ExpenseEntry from './components/ExpenseEntry';
import BottomNav from './components/BottomNav';
import { triggerHaptic } from './utils/haptics';

const LOCAL_STORAGE_KEY = 'spendwise_data_v2'; 

const App: React.FC = () => {
  const [data, setData] = useState<AppState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.recurringExpenses) parsed.recurringExpenses = [];
      return parsed;
    }
    return {
      expenses: [],
      recurringExpenses: [],
      categories: DEFAULT_CATEGORIES,
      budget: DEFAULT_BUDGET,
      settings: DEFAULT_SETTINGS,
    };
  });

  const [undoItem, setUndoItem] = useState<Expense | null>(null);
  const undoTimeoutRef = useRef<number | null>(null);
  const [isEntryOpen, setIsEntryOpen] = useState(false);

  const lastUsedCatId = useMemo(() => {
    if (data.expenses.length > 0) {
      return data.expenses[0].categoryId;
    }
    return data.categories[0].id;
  }, [data.expenses, data.categories]);

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let updated = false;
    const newExpenses: Expense[] = [];
    const updatedRecurring = data.recurringExpenses.map(item => {
      let lastDate = new Date(item.lastProcessedDate);
      lastDate.setHours(0, 0, 0, 0);
      
      const instancesToCreate: Expense[] = [];
      let currentDate = new Date(lastDate);

      const incrementDate = (date: Date, freq: Frequency) => {
        const next = new Date(date);
        if (freq === 'Daily') next.setDate(next.getDate() + 1);
        else if (freq === 'Weekly') next.setDate(next.getDate() + 7);
        else if (freq === 'Monthly') next.setMonth(next.getMonth() + 1);
        return next;
      };

      currentDate = incrementDate(currentDate, item.frequency);

      while (currentDate <= today) {
        instancesToCreate.push({
          id: crypto.randomUUID(),
          amount: item.amount,
          categoryId: item.categoryId,
          date: currentDate.toISOString().split('T')[0],
          timestamp: currentDate.getTime(),
          note: `${item.note || ''} (Auto)`.trim(),
          isRecurringInstance: true
        });
        lastDate = new Date(currentDate);
        currentDate = incrementDate(currentDate, item.frequency);
      }

      if (instancesToCreate.length > 0) {
        updated = true;
        newExpenses.push(...instancesToCreate);
        return { ...item, lastProcessedDate: lastDate.toISOString().split('T')[0] };
      }
      return item;
    });

    if (updated) {
      setData(prev => ({
        ...prev,
        expenses: [...newExpenses, ...prev.expenses],
        recurringExpenses: updatedRecurring
      }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const addExpense = (expense: Expense, recurring?: RecurringExpense, keepOpen: boolean = false) => {
    setData(prev => ({
      ...prev,
      expenses: [expense, ...prev.expenses].sort((a, b) => b.timestamp - a.timestamp),
      recurringExpenses: recurring ? [...prev.recurringExpenses, recurring] : prev.recurringExpenses
    }));
    
    if (!keepOpen) {
      setIsEntryOpen(false);
    }
  };

  const deleteExpense = (id: string) => {
    const itemToDelete = data.expenses.find(e => e.id === id);
    if (itemToDelete) {
      triggerHaptic('medium');
      if (undoTimeoutRef.current) {
        window.clearTimeout(undoTimeoutRef.current);
      }

      setUndoItem(itemToDelete);
      setData(prev => ({
        ...prev,
        expenses: prev.expenses.filter(e => e.id !== id)
      }));

      undoTimeoutRef.current = window.setTimeout(() => {
        setUndoItem(null);
        undoTimeoutRef.current = null;
      }, 5000);
    }
  };

  const deleteRecurring = (id: string) => {
    triggerHaptic('medium');
    setData(prev => ({
      ...prev,
      recurringExpenses: prev.recurringExpenses.filter(r => r.id !== id)
    }));
  };

  const undoDelete = () => {
    if (undoItem) {
      triggerHaptic('light');
      if (undoTimeoutRef.current) {
        window.clearTimeout(undoTimeoutRef.current);
        undoTimeoutRef.current = null;
      }
      addExpense(undoItem);
      setUndoItem(null);
    }
  };

  useEffect(() => {
    const theme = data.settings.theme;
    const root = window.document.documentElement;
    root.classList.add('dark');
    if (theme === 'amoled') {
      root.style.backgroundColor = '#000000';
    } else {
      root.style.backgroundColor = '#0f172a';
    }
  }, [data.settings.theme]);

  return (
    <HashRouter>
      <div className={`min-h-screen pb-28 transition-all duration-300 text-white selection:bg-blue-500/30 ${data.settings.theme === 'amoled' ? 'bg-black' : 'bg-slate-900'}`}>
        <main className="max-w-md mx-auto px-5 pt-8">
          <Routes>
            <Route path="/" element={
              <Dashboard 
                expenses={data.expenses} 
                budget={data.budget} 
                categories={data.categories} 
                settings={data.settings} 
              />
            } />
            <Route path="/history" element={
              <ExpenseList 
                expenses={data.expenses} 
                categories={data.categories} 
                settings={data.settings}
                onDelete={deleteExpense}
              />
            } />
            <Route path="/settings" element={
              <Settings 
                settings={data.settings} 
                budget={data.budget}
                categories={data.categories}
                recurringExpenses={data.recurringExpenses}
                onUpdateSettings={(s) => setData(p => ({ ...p, settings: s }))}
                onUpdateBudget={(b) => setData(p => ({ ...p, budget: b }))}
                onUpdateCategories={(c) => setData(p => ({ ...p, categories: c }))}
                onDeleteRecurring={deleteRecurring}
                onExport={() => {
                  triggerHaptic('light');
                  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `spendwise_backup_${new Date().toISOString().split('T')[0]}.json`;
                  a.click();
                }}
                onImport={(e) => {
                  triggerHaptic('light');
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    try {
                      const imported = JSON.parse(event.target?.result as string);
                      setData(imported);
                    } catch (err) {
                      alert('Invalid backup file');
                    }
                  };
                  reader.readAsText(file);
                }}
              />
            } />
          </Routes>
        </main>

        <ExpenseEntry 
          isOpen={isEntryOpen}
          onClose={() => setIsEntryOpen(false)}
          categories={data.categories} 
          settings={data.settings}
          onSave={addExpense}
          initialCategoryId={lastUsedCatId}
          existingExpenses={data.expenses}
        />

        {undoItem && !isEntryOpen && (
          <div className="fixed bottom-32 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-sm glass border border-slate-700/50 text-white px-5 py-4 rounded-[1.5rem] shadow-2xl flex justify-between items-center animate-slide-up z-30">
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-slate-100">Expense removed</span>
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-0.5">
                {data.categories.find(c => c.id === undoItem.categoryId)?.emoji} {data.settings.currencySymbol}{undoItem.amount}
              </span>
            </div>
            <button 
              onClick={undoDelete} 
              className="text-blue-400 font-black text-xs uppercase tracking-widest px-4 py-2 bg-blue-400/10 rounded-xl btn-active border border-blue-400/20"
            >
              Undo
            </button>
          </div>
        )}

        <BottomNav onAddClick={() => {
          triggerHaptic('medium');
          setIsEntryOpen(true);
        }} />
      </div>
    </HashRouter>
  );
};

export default App;
