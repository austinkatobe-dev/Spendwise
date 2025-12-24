
import React from 'react';
import { NavLink } from 'react-router-dom';
import { triggerHaptic } from '../utils/haptics';

interface BottomNavProps {
  onAddClick: () => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ onAddClick }) => {
  const linkClass = ({ isActive }: { isActive: boolean }) => 
    `flex flex-col items-center justify-center w-full py-4 transition-all duration-300 ${
      isActive ? 'text-blue-500 scale-110' : 'text-slate-500'
    }`;

  const handleClick = () => {
    triggerHaptic('light');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-slate-800/50 flex justify-around items-center z-40 max-w-md mx-auto rounded-t-[2.5rem] shadow-[0_-15px_40px_-10px_rgba(0,0,0,0.5)] h-24">
      <NavLink to="/" className={linkClass} onClick={handleClick}>
        <div className="relative">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
        <span className="text-[10px] mt-1.5 font-black uppercase tracking-[0.1em]">Stats</span>
      </NavLink>
      
      <NavLink to="/history" className={linkClass} onClick={handleClick}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <span className="text-[10px] mt-1.5 font-black uppercase tracking-[0.1em]">Log</span>
      </NavLink>

      <button onClick={onAddClick} className="flex items-center justify-center -translate-y-8 group outline-none">
        <div className="bg-blue-600 p-5 rounded-[2rem] shadow-2xl shadow-blue-500/50 text-white ring-[10px] ring-slate-900 transition-all duration-300 group-active:scale-90 group-active:shadow-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
          </svg>
        </div>
      </button>

      <NavLink to="/settings" className={linkClass} onClick={handleClick}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span className="text-[10px] mt-1.5 font-black uppercase tracking-[0.1em]">Set</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;
