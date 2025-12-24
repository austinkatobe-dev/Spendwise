
import React, { useState, useMemo } from 'react';
import { Expense, Category, UserSettings } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface ExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  settings: UserSettings;
  onDelete: (id: string) => void;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, categories, settings, onDelete }) => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(e => {
        const cat = categories.find(c => c.id === e.categoryId);
        const matchesSearch = 
          e.note?.toLowerCase().includes(search.toLowerCase()) || 
          cat?.name.toLowerCase().includes(search.toLowerCase()) ||
          e.amount.toString().includes(search);
        const matchesCat = filterCat === 'all' || e.categoryId === filterCat;
        return matchesSearch && matchesCat;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [expenses, search, filterCat, categories]);

  const grouped = useMemo(() => {
    const groups: Record<string, Expense[]> = {};
    filteredExpenses.forEach(e => {
      if (!groups[e.date]) groups[e.date] = [];
      groups[e.date].push(e);
    });
    return groups;
  }, [filteredExpenses]);

  const handleFilterChange = (id: string) => {
    triggerHaptic('light');
    setFilterCat(id);
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex justify-between items-end px-1">
        <div>
          <h1 className="text-3xl font-black tracking-tight">History</h1>
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mt-1">
            {filteredExpenses.length} Total Logs
          </p>
        </div>
      </header>

      {/* Modern Search & Filters */}
      <div className="space-y-5">
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-500 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <input 
            type="text" 
            placeholder="Search stores, tags, amounts..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800/40 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500/40 transition-all text-sm font-bold text-white placeholder-slate-600"
          />
        </div>
        
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1 px-1">
          <button 
            onClick={() => handleFilterChange('all')}
            className={`whitespace-nowrap px-5 py-2.5 rounded-2xl text-[10px] font-black tracking-widest uppercase transition-all btn-active ${
              filterCat === 'all' 
              ? 'bg-blue-600 text-white shadow-lg' 
              : 'bg-slate-800/50 text-slate-500 border border-slate-800/50'
            }`}
          >
            All Logs
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => handleFilterChange(cat.id)}
              className={`whitespace-nowrap px-5 py-2.5 rounded-2xl text-[10px] font-black tracking-widest uppercase transition-all flex items-center gap-2 btn-active ${
                filterCat === cat.id 
                ? 'bg-blue-600 text-white shadow-lg' 
                : 'bg-slate-800/50 text-slate-500 border border-slate-800/50'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-10">
        {Object.entries(grouped).length > 0 ? (
          (Object.entries(grouped) as [string, Expense[]][]).map(([date, items]) => {
            const dateObj = new Date(date);
            const isToday = new Date().toISOString().split('T')[0] === date;
            const totalForDay = items.reduce((sum, item) => sum + item.amount, 0);

            return (
              <div key={date} className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center px-2">
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                    {isToday ? 'Today\'s Gains' : dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', weekday: 'short' })}
                  </h3>
                  <span className="text-xs font-black text-slate-400">
                    {settings.currencySymbol}{totalForDay.toLocaleString()}
                  </span>
                </div>
                <div className="space-y-3">
                  {items.map((item) => {
                    const cat = categories.find(c => c.id === item.categoryId);
                    return (
                      <div 
                        key={item.id} 
                        className="group relative bg-slate-800/30 p-5 rounded-[2.2rem] border border-slate-800/50 shadow-sm flex justify-between items-center transition-all active:scale-[0.98] btn-active"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-inner border border-slate-700/30" style={{ backgroundColor: `${cat?.color}15` }}>
                            {cat?.emoji}
                          </div>
                          <div>
                            <p className="font-black text-sm tracking-tight text-white">{cat?.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {item.note && <p className="text-[11px] text-slate-500 font-bold line-clamp-1">{item.note}</p>}
                              {item.isRecurringInstance && (
                                <span className="bg-indigo-500/10 text-indigo-400 text-[8px] px-1.5 py-0.5 rounded-md font-black uppercase tracking-tighter">Auto</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="font-black text-lg tracking-tight">
                            {settings.currencySymbol}{item.amount.toLocaleString()}
                          </p>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(item.id);
                            }}
                            className="p-2 text-slate-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-32 text-center text-slate-500 animate-fade-in">
             <div className="w-20 h-20 bg-slate-800/30 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl border border-slate-800/50">🕵️‍♂️</div>
             <p className="font-black text-xs uppercase tracking-[0.2em] mb-2">No logs found</p>
             <p className="text-[11px] font-bold text-slate-600">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseList;
