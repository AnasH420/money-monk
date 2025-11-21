
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { db } from '../services/db';
import { Category, BudgetStatus } from '../types';
import { Layout } from '../components/Y2KLayout';
import { Card } from '../components/Y2KCard';
import { MonthSelector } from '../components/MonthSelector';
import { SpendingChart } from '../components/SpendingChart';
import { CategoryDetailModal } from '../components/CategoryDetailModal';
import { SweepModal } from '../components/SweepModal';
import { AnimatePresence } from 'framer-motion';
import { 
  ArrowUpRight,
  WalletCards,
  Activity,
  CreditCard,
  Plus,
  ArrowDownRight,
  Minus,
  Sparkles
} from 'lucide-react';

// --- Visual Components ---

const StatusBadge = ({ status }: { status: BudgetStatus }) => {
  const styles = {
    'neutral': 'bg-monk-text-muted/10 text-monk-text-muted border-monk-text-muted/20',
    'positive': 'bg-monk-success/10 text-monk-success border-monk-success/20 shadow-[0_0_10px_rgba(16,185,129,0.05)]',
    'warning': 'bg-monk-warning/10 text-monk-warning border-monk-warning/20 shadow-[0_0_10px_rgba(245,158,11,0.05)]',
    'danger': 'bg-monk-error/10 text-monk-error border-monk-error/20 shadow-[0_0_10px_rgba(239,68,68,0.05)]',
  };

  return (
    <span className={`
      inline-flex items-center justify-center px-2.5 py-[2px] border
      rounded-full text-[9px] font-bold tracking-widest uppercase
      ${styles[status.tone]}
    `}>
      {status.label}
    </span>
  );
};

const CategoryIcon = ({ icon, color }: { icon?: string, color?: string }) => {
  return (
    <div 
      className="w-9 h-9 rounded-full bg-monk-surface border border-monk-border/10 flex items-center justify-center text-lg group-hover:bg-monk-border/20 transition-all duration-300 shadow-inner text-monk-text-primary"
      style={{ boxShadow: color ? `inset 0 0 10px ${color}10` : undefined }}
    >
      {icon || '🏷️'}
    </div>
  );
};

// --- Main Component ---

export const Dashboard = () => {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<{
    incomeAmount: number;
    categories: Category[];
    totalSpent: number;
    totalRemaining: number;
    trend?: { diff: number, direction: 'up' | 'down' | 'flat' };
  } | null>(null);
  
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [showSweep, setShowSweep] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Default to current YYYY-MM if not in URL
  const monthKey = searchParams.get('month') || new Date().toISOString().slice(0, 7);

  useEffect(() => {
    const dashboardData = db.getDashboardData(monthKey);
    setData(dashboardData);
  }, [monthKey, refreshTrigger]);

  // If we have a selected category, we need to keep its data fresh too
  // when the dashboard refreshes (e.g. after adding a tx)
  useEffect(() => {
    if (selectedCategory && data) {
       const freshCat = data.categories.find(c => c.id === selectedCategory.id);
       if (freshCat) setSelectedCategory(freshCat);
    }
  }, [data]);

  if (!data) return (
    <Layout>
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <div className="w-5 h-5 border-2 border-monk-border/30 border-t-monk-text-primary rounded-full animate-spin" />
      </div>
    </Layout>
  );

  const now = new Date();
  const isCurrentMonth = monthKey === now.toISOString().slice(0, 7);
  const daysInMonth = new Date(parseInt(monthKey.split('-')[0]), parseInt(monthKey.split('-')[1]), 0).getDate();
  const daysElapsed = isCurrentMonth ? Math.max(1, now.getDate()) : daysInMonth;
  
  const dailyAvg = Math.round(data.totalSpent / daysElapsed);
  const hasIncome = data.incomeAmount > 0;
  const budgetUsage = hasIncome ? Math.min((data.totalSpent / data.incomeAmount) * 100, 100) : 0;

  // Helper for month display name
  const monthName = new Date(`${monthKey}-01`).toLocaleString('default', { month: 'long', year: 'numeric' });

  // Trend Logic for UI
  const trend = data.trend || { diff: 0, direction: 'flat' };
  const trendColor = trend.direction === 'down' ? 'text-monk-success' : trend.direction === 'up' ? 'text-monk-error' : 'text-monk-text-muted';
  const TrendIcon = trend.direction === 'down' ? ArrowDownRight : trend.direction === 'up' ? ArrowUpRight : Minus;

  // Trigger Sweep
  const handleSweepClick = () => {
    if (data.totalRemaining > 0 && hasIncome) {
      db.vibrate(10);
      setShowSweep(true);
    }
  };

  const handleCategoryClick = (cat: Category) => {
    if (hasIncome) {
      db.vibrate(5);
      setSelectedCategory(cat);
    }
  };

  return (
    <Layout>
      <AnimatePresence>
        {selectedCategory && (
          <CategoryDetailModal 
            category={selectedCategory} 
            monthKey={monthKey} 
            onClose={() => setSelectedCategory(null)}
            onUpdate={() => setRefreshTrigger(prev => prev + 1)}
          />
        )}
        {showSweep && (
          <SweepModal
            remainingAmount={data.totalRemaining}
            monthKey={monthKey}
            onClose={() => setShowSweep(false)}
            onSweepComplete={() => {
              setShowSweep(false);
              setRefreshTrigger(prev => prev + 1);
            }}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-6">
        
        {/* --- Hero Card --- */}
        <Card variant="hero" className="ring-1 ring-monk-border/20">
          {/* Ambient Light Blob */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-monk-accent/20 blur-[80px] rounded-full pointer-events-none opacity-60" />
          
          <div className="relative z-10 flex flex-col gap-8">
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-monk-text-muted">
                  {hasIncome ? 'Remaining Budget' : 'Budget Setup'}
                </span>
                <MonthSelector />
              </div>
              
              <button 
                onClick={handleSweepClick}
                className={`w-10 h-10 rounded-full border border-monk-border/10 flex items-center justify-center shadow-inner transition-all ${hasIncome && data.totalRemaining > 0 ? 'bg-monk-surface hover:bg-monk-accent/20 text-monk-accent animate-pulse hover:animate-none' : 'bg-monk-surface/50 text-monk-text-primary'}`}
                aria-label={hasIncome && data.totalRemaining > 0 ? "Sweep Savings" : "Wallet"}
              >
                {hasIncome && data.totalRemaining > 0 ? <Sparkles size={18} /> : <WalletCards size={18} />}
              </button>
            </div>

            {hasIncome ? (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-medium text-monk-text-muted">AED</span>
                    <span className="text-5xl font-display font-medium text-monk-text-primary tracking-tight drop-shadow-sm" data-private>
                      {data.totalRemaining.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-monk-text-muted">
                    <span>of</span>
                    <span className="text-monk-text-primary font-medium" data-private>AED {data.incomeAmount.toLocaleString()}</span>
                    <span>income</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-medium uppercase tracking-wider text-monk-text-muted">
                    <span>{budgetUsage.toFixed(1)}% Depleted</span>
                  </div>
                  <div className="w-full h-1.5 bg-monk-border/20 rounded-full overflow-hidden border border-monk-border/20">
                    <div 
                      className="h-full bg-monk-text-primary rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)] transition-all duration-1000 ease-out" 
                      style={{ width: `${budgetUsage}%` }}
                    />
                  </div>
                </div>
              </>
            ) : (
              // Empty State Logic
              <div className="flex flex-col gap-4 py-2">
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg font-medium text-monk-text-primary">No income set</h2>
                  <p className="text-xs text-monk-text-muted leading-relaxed">
                    Add this month's income to activate your budget for {monthName}.
                  </p>
                </div>
                <Link 
                  to={`/income?month=${monthKey}`}
                  onClick={() => db.vibrate(10)}
                  className="inline-flex items-center justify-center gap-2 bg-monk-text-primary text-monk-bg text-sm font-bold py-3 px-4 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all shadow-glow-sm w-full"
                >
                  <Plus size={16} strokeWidth={3} />
                  <span>Set Income</span>
                </Link>
              </div>
            )}
          </div>
        </Card>

        {/* --- Stats Grid --- */}
        <div className="grid grid-cols-2 gap-4">
          
          <Card variant="glass" noPadding className="relative overflow-hidden group p-0 h-32">
            <div className="absolute inset-0 bg-gradient-to-br from-monk-error/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="p-5 flex flex-col justify-between h-full relative z-10">
              <div className="flex justify-between items-start">
                <div className="p-1.5 rounded-md bg-monk-surface text-monk-text-muted border border-monk-border/20 shadow-inner">
                  <CreditCard size={14} />
                </div>
                
                {/* Trend Indicator */}
                {trend.direction !== 'flat' && (
                  <div className={`flex items-center gap-0.5 text-[9px] font-bold px-2 py-0.5 rounded-full border border-monk-border/10 bg-monk-surface ${trendColor}`}>
                     <TrendIcon size={10} />
                     <span>{trend.diff}%</span>
                  </div>
                )}
              </div>
              
              <div>
                <span className="text-[9px] font-bold uppercase tracking-widest text-monk-text-muted block mb-1">
                  Total Spent
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xs text-monk-text-muted font-medium">AED</span>
                  <span className="text-xl font-display font-semibold text-monk-text-primary tracking-tight" data-private>
                     {data.totalSpent.toLocaleString()}
                  </span>
                </div>
              </div>

              {hasIncome && (
                <div className="absolute bottom-0 left-0 w-full h-[3px] bg-monk-border/10">
                  <div 
                     className="h-full bg-gradient-to-r from-monk-error to-monk-error/70 transition-all duration-1000"
                     style={{ width: `${budgetUsage}%` }}
                  />
                </div>
              )}
            </div>
          </Card>

          <Card variant="glass" noPadding className="relative overflow-hidden group p-0 h-32">
             <div className="absolute inset-0 bg-gradient-to-br from-monk-success/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

             <div className="p-5 flex flex-col justify-between h-full relative z-10">
                <div className="flex justify-between items-start">
                   <div className="p-1.5 rounded-md bg-monk-surface text-monk-text-muted border border-monk-border/20 shadow-inner">
                     <Activity size={14} />
                   </div>
                   <Sparkles size={14} className="text-monk-text-muted/30 group-hover:text-monk-accent transition-colors duration-500 animate-pulse" />
                </div>

                <div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-monk-text-muted block mb-1">
                    Daily Avg
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xs text-monk-text-muted font-medium">AED</span>
                    <span className="text-xl font-display font-semibold text-monk-text-primary tracking-tight" data-private>
                       {dailyAvg.toLocaleString()}
                    </span>
                  </div>
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 h-12 opacity-10 pointer-events-none mix-blend-overlay">
                   <svg viewBox="0 0 100 40" className="w-full h-full" preserveAspectRatio="none">
                      <path d="M0 35 Q 15 38, 30 25 T 60 20 T 85 10 T 100 5 V 40 H 0 Z" fill="currentColor" className="text-monk-success" />
                   </svg>
                </div>
             </div>
          </Card>
        </div>

        {/* --- Spending Chart & Breakdown --- */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1 pb-2">
            <h2 className="text-[11px] font-bold text-monk-text-muted uppercase tracking-widest">
              Spending Breakdown
            </h2>
            <div className="h-[1px] flex-1 mx-4 bg-gradient-to-r from-monk-border/20 to-transparent" />
          </div>

          {/* Analytics Chart */}
          {hasIncome && data.totalSpent > 0 && (
            <div className="mb-2 animate-fade-in">
               <SpendingChart categories={data.categories} totalSpent={data.totalSpent} />
            </div>
          )}

          <div className="flex flex-col">
            {data.categories.length === 0 ? (
               <div className="py-8 text-center text-xs text-monk-text-muted">No categories found.</div>
            ) : (
              data.categories.map((cat) => (
              <div 
                key={cat.id} 
                onClick={() => handleCategoryClick(cat)}
                className={`group relative flex items-center justify-between py-4 border-b border-monk-border/10 last:border-0 hover:bg-monk-surface/50 px-2 -mx-2 rounded-xl transition-all duration-300 ${hasIncome ? 'cursor-pointer active:scale-[0.98]' : ''}`}
              >
                
                <div className="flex items-center gap-4">
                  <CategoryIcon icon={cat.icon} color={cat.color} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-monk-text-primary group-hover:text-monk-accent transition-colors">
                      {cat.name}
                    </span>
                    <div className="flex items-baseline gap-1.5 font-mono text-[10px]">
                      <span className="text-monk-text-primary font-medium" data-private>AED {(cat.spent || 0).toLocaleString()}</span>
                      <span className="text-monk-text-muted">/</span> 
                      <span className={`text-monk-text-muted ${!hasIncome && 'opacity-50'}`} data-private>{cat.monthlyLimit.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 min-w-[100px]">
                  {/* Only show status badge if Income is set */}
                  {hasIncome && cat.status && <StatusBadge status={cat.status} />}
                  
                  {/* Progress bar - dimmer if no income */}
                  <div className={`w-20 h-1 bg-monk-surface border border-monk-border/20 rounded-full overflow-hidden ${!hasIncome ? 'opacity-30' : ''}`}>
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ease-out`}
                      style={{ 
                        width: `${Math.min(cat.usageRatio || 0, 100)}%`,
                        backgroundColor: cat.color || 'currentColor'
                      }} 
                    />
                  </div>
                </div>

              </div>
            )))}
          </div>
          
          {!hasIncome && (
            <div className="text-center py-4 text-[10px] text-monk-text-muted italic opacity-50">
              Set income to activate category budgets
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};
