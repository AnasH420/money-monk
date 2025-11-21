import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

export const MonthSelector = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentMonthStr = searchParams.get('month') || new Date().toISOString().slice(0, 7);
  const date = new Date(`${currentMonthStr}-01`);
  const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });

  const navigateMonth = (delta: number) => {
    const newDate = new Date(date);
    newDate.setMonth(newDate.getMonth() + delta);
    const newMonthStr = newDate.toISOString().slice(0, 7);
    setSearchParams({ month: newMonthStr });
  };

  const handleNativePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      setSearchParams({ month: e.target.value });
    }
  };

  return (
    <div className="relative flex items-center bg-monk-surface/80 border border-monk-border/10 rounded-full p-0.5 backdrop-blur-md shadow-inner select-none group hover:border-monk-accent/30 transition-colors">
      
      <button 
        onClick={(e) => { e.stopPropagation(); navigateMonth(-1); }}
        className="relative z-20 w-9 h-9 flex items-center justify-center rounded-full hover:bg-monk-border/50 active:bg-monk-border text-monk-text-secondary hover:text-monk-text-primary transition-colors"
      >
        <ChevronLeft size={16} />
      </button>
      
      <div className="relative flex items-center justify-center gap-2 px-2 min-w-[110px] h-full cursor-pointer">
        <Calendar size={12} className="text-monk-accent pointer-events-none" />
        <span className="text-[11px] font-display font-medium text-monk-text-primary uppercase tracking-wider text-center pointer-events-none">
          {monthName}
        </span>
        
        <input 
          type="month"
          value={currentMonthStr}
          onChange={handleNativePickerChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
      </div>

      <button 
        onClick={(e) => { e.stopPropagation(); navigateMonth(1); }}
        className="relative z-20 w-9 h-9 flex items-center justify-center rounded-full hover:bg-monk-border/50 active:bg-monk-border text-monk-text-secondary hover:text-monk-text-primary transition-colors"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};