
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Category, Expense, UserSettings, RecurringExpense, Frequency } from '../types';
import { GoogleGenAI, Type } from '@google/genai';
import { triggerHaptic } from '../utils/haptics';

interface ExpenseEntryProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  settings: UserSettings;
  onSave: (expense: Expense, recurring?: RecurringExpense, keepOpen?: boolean) => void;
  initialCategoryId?: string;
  existingExpenses: Expense[];
}

const ExpenseEntry: React.FC<ExpenseEntryProps> = ({ 
  isOpen, 
  onClose, 
  categories, 
  settings, 
  onSave, 
  initialCategoryId, 
  existingExpenses 
}) => {
  const [amount, setAmount] = useState<string>('');
  const [selectedCatId, setSelectedCatId] = useState<string>(initialCategoryId || categories[0].id);
  const [note, setNote] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>('Monthly');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [showDuplicateWarn, setShowDuplicateWarn] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Swipe and Drag Logic
  const [dragY, setDragY] = useState(0);
  const dragStartRef = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDragY(0);
      setIsSuccess(false);
      setShowToast(false);
      setAmount('');
      setNote('');
      setDate(new Date().toISOString().split('T')[0]);
      setIsRecurring(false);
      setSelectedCatId(initialCategoryId || categories[0].id);
      
      const timer = setTimeout(() => {
        amountInputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialCategoryId, categories]);

  const checkForDuplicate = () => {
    const numAmount = parseFloat(amount);
    if (!numAmount) return false;
    
    const nowTimestamp = Date.now();
    return existingExpenses.some(e => 
      e.amount === numAmount && 
      e.categoryId === selectedCatId &&
      (nowTimestamp - e.timestamp) < 60000 
    );
  };

  const handleVoiceInput = () => {
    triggerHaptic('light');
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      triggerHaptic('medium');
      
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const catMap = categories.map(c => `${c.id}:${c.name}`).join(', ');
        const prompt = `Extract financial data from: "${transcript}". 
          Available Category IDs: ${catMap}.
          Return JSON only: { "amount": number, "categoryId": "string", "note": "string" }.
          If no category matches, pick the closest or use 'food'.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                amount: { type: Type.NUMBER },
                categoryId: { type: Type.STRING },
                note: { type: Type.STRING }
              },
              required: ['amount', 'categoryId', 'note']
            }
          }
        });

        const data = JSON.parse(response.text);
        if (data.amount) setAmount(data.amount.toString());
        if (data.categoryId && categories.some(c => c.id === data.categoryId)) {
          setSelectedCatId(data.categoryId);
        }
        if (data.note) setNote(data.note);
      } catch (err) {
        console.error("AI Voice Parse Error", err);
      }
    };

    recognition.start();
  };

  const handleSave = (keepOpen: boolean = false) => {
    const numAmount = parseFloat(amount);
    if (!numAmount || isNaN(numAmount)) return;

    if (!showDuplicateWarn && checkForDuplicate()) {
      triggerHaptic('medium');
      setShowDuplicateWarn(true);
      return;
    }

    triggerHaptic('medium');
    const now = Date.now();
    const expenseId = crypto.randomUUID();
    const newExpense: Expense = {
      id: expenseId,
      amount: numAmount,
      categoryId: selectedCatId,
      date,
      timestamp: now,
      note: note.trim() || undefined,
      tags: note.match(/#\w+/g)?.map(t => t.slice(1))
    };

    let recurring: RecurringExpense | undefined;
    if (isRecurring) {
      recurring = {
        id: crypto.randomUUID(),
        amount: numAmount,
        categoryId: selectedCatId,
        note: note.trim() || undefined,
        frequency,
        startDate: date,
        lastProcessedDate: date
      };
    }

    if (keepOpen) {
      // Instant clear for continuous logging
      setAmount('');
      setNote('');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      onSave(newExpense, recurring, true);
      amountInputRef.current?.focus();
    } else {
      setIsSuccess(true);
      setTimeout(() => {
        onSave(newExpense, recurring, false);
      }, 600);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    dragStartRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (dragStartRef.current === null) return;
    const currentY = e.touches[0].clientY;
    const delta = currentY - dragStartRef.current;
    if (delta > 0) {
      setDragY(delta);
    }
  };

  const handleTouchEnd = () => {
    if (dragY > 150) {
      triggerHaptic('light');
      onClose();
    } else {
      setDragY(0);
    }
    dragStartRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave(false);
    }
  };

  const recentExpenses = useMemo(() => {
    return existingExpenses.slice(0, 3);
  }, [existingExpenses]);

  if (!isOpen && !isSuccess) return null;

  return (
    <div className={`fixed inset-0 z-50 flex flex-col justify-end transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose}></div>
      
      {/* Bottom Sheet Container */}
      <div 
        ref={sheetRef}
        className="relative max-w-md mx-auto w-full glass rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.5)] border-t border-slate-700/50 flex flex-col animate-slide-up-sheet overflow-hidden"
        style={{ 
          maxHeight: '92vh',
          transform: `translateY(${dragY}px)`,
          transition: dragStartRef.current === null ? 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)' : 'none'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="handle-bar"></div>

        <div className="px-6 pb-10 overflow-y-auto no-scrollbar">
          {isSuccess ? (
            <div className="py-20 flex flex-col items-center justify-center animate-fade-in text-center">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center animate-bounce shadow-[0_0_40px_rgba(16,185,129,0.4)]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="mt-8 text-xl font-black tracking-tighter uppercase">Vault Updated</h2>
            </div>
          ) : (
            <div className="space-y-6 pt-2">
              <header className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-black tracking-tight text-white">Log Expense</h1>
                  {showToast && (
                    <span className="bg-emerald-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black animate-fade-in uppercase tracking-widest">Added!</span>
                  )}
                </div>
                <button 
                  onClick={handleVoiceInput}
                  className={`w-10 h-10 flex items-center justify-center rounded-2xl border transition-all btn-active ${isListening ? 'bg-red-500 border-red-400 text-white animate-pulse' : 'bg-slate-800/50 border-slate-700/30 text-blue-400'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0 5 5 0 01-10 0 1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h10a1 1 0 100-2h-5v-2.07z" clipRule="evenodd" />
                  </svg>
                </button>
              </header>

              {/* Amount Display */}
              <div className="relative text-center py-2 group">
                <div className="absolute left-1/2 -translate-x-[6.5rem] top-1/2 -translate-y-1/2 text-4xl text-blue-500 font-black opacity-30 group-focus-within:opacity-100 transition-opacity">
                  {settings.currencySymbol}
                </div>
                <input
                  ref={amountInputRef}
                  type="number"
                  inputMode="decimal"
                  placeholder="0"
                  value={amount}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setShowDuplicateWarn(false);
                  }}
                  className="w-full text-center text-8xl font-black bg-transparent outline-none placeholder-slate-800 tracking-tighter caret-blue-500 animate-pulse-focus"
                />
              </div>

              {/* Categories Grid - Enhanced Visual Selection */}
              <div className="grid grid-cols-4 gap-2.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { triggerHaptic('light'); setSelectedCatId(cat.id); setShowDuplicateWarn(false); }}
                    className={`relative flex flex-col items-center gap-1.5 p-3.5 rounded-[1.8rem] transition-all duration-300 btn-active border-2 ${
                      selectedCatId === cat.id 
                        ? 'bg-blue-600 border-white/60 shadow-[0_0_35px_rgba(37,99,235,0.7)] text-white scale-110 z-10' 
                        : 'bg-slate-800/40 border-slate-700/20 text-slate-500 grayscale opacity-60 hover:opacity-100 hover:border-slate-600'
                    }`}
                  >
                    {selectedCatId === cat.id && (
                      <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_white]"></div>
                    )}
                    <span className="text-2xl transition-transform duration-300 group-hover:scale-110">{cat.emoji}</span>
                    <span className="text-[7px] font-black truncate w-full text-center uppercase tracking-widest">{cat.name}</span>
                  </button>
                ))}
              </div>

              {/* Detailed Inputs */}
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="What was this for?"
                  value={note}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-500/40 font-bold text-sm"
                />
                
                <div className="flex gap-3">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="flex-1 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-blue-500/40 font-bold text-sm color-scheme-dark"
                  />
                  <button 
                    onClick={() => { triggerHaptic('light'); setIsRecurring(!isRecurring); }}
                    className={`px-5 rounded-2xl border transition-all flex items-center justify-center ${isRecurring ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-900/50 border-slate-800 text-slate-500'}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>

              {showDuplicateWarn && (
                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl text-[10px] font-black text-amber-500 uppercase tracking-wider flex items-center gap-3 animate-slide-up">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span>Recently logged. Double entries?</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => handleSave(true)}
                  disabled={!amount || parseFloat(amount) <= 0}
                  className="bg-slate-800/80 text-white py-5 rounded-[2rem] font-black border border-slate-700/50 disabled:opacity-20 transition-all btn-active text-[9px] uppercase tracking-widest"
                >
                  Save & More
                </button>
                <button
                  onClick={() => handleSave(false)}
                  disabled={!amount || parseFloat(amount) <= 0}
                  className="bg-blue-600 text-white py-5 rounded-[2rem] font-black shadow-lg shadow-blue-500/20 disabled:opacity-20 transition-all btn-active text-[9px] uppercase tracking-widest"
                >
                  Save & Close
                </button>
              </div>

              {/* Recent History Peek */}
              {recentExpenses.length > 0 && (
                <div className="pt-6 mt-2 border-t border-slate-800/50">
                   <h3 className="text-[8px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4">Just logged</h3>
                   <div className="space-y-2">
                      {recentExpenses.map(exp => {
                        const cat = categories.find(c => c.id === exp.categoryId);
                        return (
                          <div key={exp.id} className="flex justify-between items-center bg-slate-900/40 p-3 rounded-2xl border border-slate-800/30">
                            <div className="flex items-center gap-3">
                              <span className="text-lg">{cat?.emoji}</span>
                              <span className="text-[10px] font-bold text-slate-300 truncate max-w-[120px]">{exp.note || cat?.name}</span>
                            </div>
                            <span className="text-[11px] font-black text-slate-100">{settings.currencySymbol}{exp.amount}</span>
                          </div>
                        );
                      })}
                   </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpenseEntry;
