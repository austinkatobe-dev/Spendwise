
import React from 'react';
import { UserSettings, Budget, Category, RecurringExpense } from '../types';

interface SettingsProps {
  settings: UserSettings;
  budget: Budget;
  categories: Category[];
  recurringExpenses: RecurringExpense[];
  onUpdateSettings: (s: UserSettings) => void;
  onUpdateBudget: (b: Budget) => void;
  onUpdateCategories: (c: Category[]) => void;
  onDeleteRecurring: (id: string) => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  settings, 
  budget, 
  categories,
  recurringExpenses,
  onUpdateSettings, 
  onUpdateBudget,
  onUpdateCategories,
  onDeleteRecurring,
  onExport,
  onImport
}) => {
  return (
    <div className="space-y-8 pb-16 animate-fade-in">
      <header className="px-1">
        <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-slate-400 text-sm font-medium">Control your SpendWise experience.</p>
      </header>

      {/* Main Budget Editor */}
      <section className="space-y-4">
        <div className="bg-slate-800 p-6 rounded-[2.5rem] border border-slate-700 shadow-sm">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-6 px-1">Budget Thresholds</h2>
          <div className="space-y-6">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-blue-900/30 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
                🗓️
              </div>
              <div className="flex-1">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Monthly Budget</p>
                <div className="flex items-center gap-1">
                  <span className="text-2xl font-extrabold text-blue-500">{settings.currencySymbol}</span>
                  <input 
                    type="number" 
                    value={budget.monthly}
                    onChange={(e) => onUpdateBudget({ ...budget, monthly: parseFloat(e.target.value) || 0 })}
                    className="w-full text-2xl font-extrabold bg-transparent border-none p-0 focus:ring-0 outline-none"
                  />
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-700">
              <div className="bg-slate-900 p-4 rounded-3xl">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Weekly</p>
                <div className="flex items-center gap-1">
                   <span className="text-sm font-bold text-slate-500">{settings.currencySymbol}</span>
                   <input 
                    type="number" 
                    value={budget.weekly}
                    onChange={(e) => onUpdateBudget({ ...budget, weekly: parseFloat(e.target.value) || 0 })}
                    className="w-full font-extrabold bg-transparent outline-none text-white"
                  />
                </div>
              </div>
              <div className="bg-slate-900 p-4 rounded-3xl">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Daily</p>
                <div className="flex items-center gap-1">
                   <span className="text-sm font-bold text-slate-500">{settings.currencySymbol}</span>
                   <input 
                    type="number" 
                    value={budget.daily}
                    onChange={(e) => onUpdateBudget({ ...budget, daily: parseFloat(e.target.value) || 0 })}
                    className="w-full font-extrabold bg-transparent outline-none text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Preferences Card */}
      <section className="space-y-4">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 px-1">Interface</h2>
        <div className="bg-slate-800 rounded-[2.5rem] border border-slate-700 divide-y divide-slate-700 shadow-sm overflow-hidden">
          <div className="p-5 flex justify-between items-center group">
            <span className="text-sm font-bold text-white">Currency Symbol</span>
            <input 
              type="text" 
              value={settings.currencySymbol}
              onChange={(e) => onUpdateSettings({ ...settings, currencySymbol: e.target.value })}
              className="bg-slate-900 border-none rounded-xl px-3 py-2 w-16 text-center text-sm font-bold focus:ring-2 focus:ring-blue-500 text-white"
            />
          </div>
          <div className="p-5 flex justify-between items-center group">
            <span className="text-sm font-bold text-white">App Theme</span>
            <select 
              value={settings.theme}
              onChange={(e) => onUpdateSettings({ ...settings, theme: e.target.value as any })}
              className="bg-slate-900 border-none rounded-xl px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none text-white"
            >
              <option value="dark">🌙 Dark Slate</option>
              <option value="amoled">🌑 AMOLED Black</option>
            </select>
          </div>
        </div>
      </section>

      {/* Recurring Management */}
      {recurringExpenses.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 px-1">Subscriptions & Bills</h2>
          <div className="space-y-3">
            {recurringExpenses.map(item => {
              const cat = categories.find(c => c.id === item.categoryId);
              return (
                <div key={item.id} className="bg-slate-800 p-5 rounded-[2rem] border border-slate-700 shadow-sm flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-inner bg-slate-900">
                      {cat?.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-white">{item.note || cat?.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{item.frequency} • {settings.currencySymbol}{item.amount}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => onDeleteRecurring(item.id)}
                    className="w-10 h-10 flex items-center justify-center text-red-400 bg-red-900/20 rounded-xl btn-active"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Data Management */}
      <section className="space-y-4">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 px-1">Data Management</h2>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
             <button 
              onClick={onExport}
              className="bg-slate-800 p-5 rounded-[2rem] border border-slate-700 shadow-sm flex flex-col items-center justify-center gap-3 text-center btn-active"
            >
              <div className="w-10 h-10 bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">Export JSON</span>
            </button>
            
            <label className="relative cursor-pointer group">
              <input 
                type="file" 
                accept=".json"
                onChange={onImport}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="bg-slate-800 p-5 rounded-[2rem] border border-slate-700 shadow-sm flex flex-col items-center justify-center gap-3 text-center h-full group-active:scale-95 transition-transform">
                <div className="w-10 h-10 bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM9.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414-1.414l3-3z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">Import Backup</span>
              </div>
            </label>
          </div>

          <button 
            onClick={() => {
              if (confirm('Are you absolutely sure? This will delete all expenses and settings permanently.')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="w-full bg-red-900/10 p-5 rounded-[2rem] border border-red-900/20 text-red-500 text-xs font-extrabold uppercase tracking-widest btn-active"
          >
            Clear All Data Permanently
          </button>

          <div className="p-5 rounded-[2rem] bg-slate-900 text-slate-500 text-[10px] leading-relaxed font-bold tracking-tight">
             🛡️ PRIVACY FIRST: SpendWise operates 100% locally. Your financial data never leaves this device. No trackers, no accounts, just you.
          </div>
        </div>
      </section>

      <div className="text-center pt-8 pb-4">
        <p className="text-[10px] text-slate-600 uppercase font-black tracking-[0.3em]">SpendWise Premium Experience</p>
        <p className="text-[10px] text-slate-700 mt-1 uppercase font-bold">Built for Zero Friction</p>
      </div>
    </div>
  );
};

export default Settings;
