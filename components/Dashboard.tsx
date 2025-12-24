
import React, { useMemo, useState, useEffect } from 'react';
import { Expense, Budget, Category, UserSettings } from '../types';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { GoogleGenAI } from '@google/genai';

interface DashboardProps {
  expenses: Expense[];
  budget: Budget;
  categories: Category[];
  settings: UserSettings;
}

const Dashboard: React.FC<DashboardProps> = ({ expenses, budget, categories, settings }) => {
  const [smartInsight, setSmartInsight] = useState<string>('');

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 18) return 'Afternoon';
    return 'Evening';
  }, []);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayExpenses = expenses.filter(e => e.date === today);
    const spentToday = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

    const monthStart = new Date();
    monthStart.setDate(1);
    const monthExpenses = expenses.filter(e => new Date(e.date) >= monthStart);
    const spentThisMonth = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const last7Days = [...Array(7)].map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayTotal = expenses
        .filter(e => e.date === dateStr)
        .reduce((sum, e) => sum + e.amount, 0);
      return { 
        day: date.toLocaleDateString(undefined, { weekday: 'short' }),
        amount: dayTotal 
      };
    }).reverse();

    const avgDaily = monthExpenses.length > 0 ? spentThisMonth / new Date().getDate() : 0;

    return {
      spentToday,
      spentThisMonth,
      last7Days,
      avgDaily,
      remainingMonthly: Math.max(0, budget.monthly - spentThisMonth),
      monthlyProgress: Math.min(100, (spentThisMonth / budget.monthly) * 100)
    };
  }, [expenses, budget]);

  useEffect(() => {
    const generateInsights = async () => {
      if (expenses.length < 5) return;
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const recentData = expenses.slice(0, 10).map(e => ({ a: e.amount, c: categories.find(cat => cat.id === e.categoryId)?.name }));
        const prompt = `Short financial tip based on ${JSON.stringify(recentData)}. Max 10 words. Friendly tone. Currency ${settings.currencySymbol}.`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
        });
        
        if (response.text) setSmartInsight(response.text.trim());
      } catch (err) { /* Silent fail for premium feel */ }
    };
    generateInsights();
  }, [expenses.length]);

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <header className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">Hey, {greeting}! 👋</h1>
          <p className="text-slate-500 text-[11px] font-black uppercase tracking-[0.3em] mt-1">Daily Status Check</p>
        </div>
        <div className="h-12 w-12 bg-slate-800/80 rounded-[1.2rem] flex items-center justify-center text-xl border border-slate-700/50 shadow-inner">
          ✨
        </div>
      </header>

      {/* Premium Hero Budget Card */}
      <div className="relative overflow-hidden bg-gradient-to-b from-slate-800 to-slate-900 rounded-[3rem] p-10 text-white border border-slate-700/50 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)]">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-600/10 blur-[120px] rounded-full"></div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-10">
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">Available Balance</span>
            <div className="bg-blue-600/20 text-blue-400 px-4 py-2 rounded-2xl text-[10px] font-black tracking-widest uppercase border border-blue-600/30">
              Safe Zone
            </div>
          </div>
          
          <div className="flex items-baseline gap-3 mb-10">
            <span className="text-7xl font-black tracking-tighter">
              {settings.currencySymbol}{stats.remainingMonthly.toLocaleString()}
            </span>
            <span className="text-slate-500 font-black text-xs uppercase tracking-widest">Left</span>
          </div>
          
          <div className="space-y-5">
            <div className="w-full bg-slate-950 h-4 rounded-full overflow-hidden p-1 border border-slate-800 shadow-inner">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(59,130,246,0.5)] ${stats.monthlyProgress > 85 ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`}
                style={{ width: `${stats.monthlyProgress}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] px-1">
              <span>{Math.round(stats.monthlyProgress)}% Spent</span>
              <span>Target: {settings.currencySymbol}{budget.monthly.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Stats Row */}
      <div className="grid grid-cols-2 gap-5 px-1">
        <div className="bg-slate-800/30 p-6 rounded-[2.5rem] border border-slate-800/50 shadow-sm transition-transform active:scale-95 btn-active group">
          <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Today's Total</p>
          <p className="text-3xl font-black tracking-tighter group-active:text-blue-400 transition-colors">
            {settings.currencySymbol}{stats.spentToday}
          </p>
          <div className={`mt-4 w-fit px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${stats.spentToday > budget.daily ? 'bg-red-950 text-red-400 border border-red-900/50' : 'bg-emerald-950 text-emerald-400 border border-emerald-900/50'}`}>
            {stats.spentToday > budget.daily ? 'Cap Reached' : 'Within Cap'}
          </div>
        </div>
        <div className="bg-slate-800/30 p-6 rounded-[2.5rem] border border-slate-800/50 shadow-sm">
          <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Daily Pace</p>
          <p className="text-3xl font-black tracking-tighter">
            {settings.currencySymbol}{Math.round(stats.avgDaily)}
          </p>
          <p className="text-[10px] mt-4 text-slate-500 font-black uppercase tracking-widest">Avg daily spend</p>
        </div>
      </div>

      {/* AI Smart Insight */}
      {smartInsight && (
        <div className="bg-indigo-600/5 p-6 rounded-[2.8rem] border border-indigo-600/10 flex gap-5 items-center animate-slide-up mx-1">
          <div className="bg-indigo-600/10 text-indigo-400 p-4 rounded-[1.2rem] border border-indigo-600/20 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.477.859h4.0z" />
            </svg>
          </div>
          <p className="text-sm text-indigo-200 font-bold leading-tight tracking-tight italic">
            "{smartInsight}"
          </p>
        </div>
      )}

      {/* Weekly Visualizer */}
      <div className="bg-slate-800/20 p-8 rounded-[3rem] border border-slate-800/40 mx-1">
        <h3 className="font-black text-[10px] uppercase tracking-[0.4em] text-slate-600 mb-10 px-1">
          Spending Momentum
        </h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.last7Days}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#334155', fontWeight: 900}} />
              <Tooltip 
                cursor={{fill: 'rgba(255,255,255,0.02)'}}
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '20px', border: '1px solid #1e293b', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', fontSize: '12px', fontWeight: '900', padding: '12px' }}
              />
              <Bar dataKey="amount" radius={[12, 12, 12, 12]} barSize={34}>
                {stats.last7Days.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.amount > budget.daily ? '#ef4444' : '#3b82f6'} 
                    fillOpacity={entry.amount > 0 ? 0.9 : 0.1}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {expenses.length === 0 && (
        <div className="py-24 text-center animate-fade-in px-5">
          <div className="w-32 h-32 bg-slate-800/40 rounded-full flex items-center justify-center mx-auto mb-10 text-6xl shadow-inner border border-slate-700/20 grayscale">
            🌱
          </div>
          <h3 className="text-2xl font-black tracking-tighter mb-3">Begin your journey.</h3>
          <p className="text-slate-600 text-sm font-bold max-w-[240px] mx-auto leading-relaxed">
            Your vault is currently empty. Start logging to build your financial intelligence.
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
