
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Layout } from '../components/Y2KLayout';
import { Card } from '../components/Y2KCard';
import { db } from '../services/db';
import { Category, CategoryType } from '../types';
import { MonthSelector } from '../components/MonthSelector';
import { ArrowRight, Check, CheckCircle2, Circle, Unlock } from 'lucide-react';

export const IncomePage = () => {
  const [searchParams] = useSearchParams();
  const monthKey = searchParams.get('month') || new Date().toISOString().slice(0, 7);
  
  const [amount, setAmount] = useState<string>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [paidStatus, setPaidStatus] = useState<Record<string, boolean>>({});
  const [lastRefresh, setLastRefresh] = useState(Date.now()); 
  const [saveState, setSaveState] = useState<'idle' | 'saved'>('idle');

  useEffect(() => {
    // 1. Load Income
    const currentAmount = db.getIncomeForMonth(monthKey);
    setAmount(currentAmount > 0 ? currentAmount.toString() : '');
    
    // 2. Load Categories
    const allCats = db.getCategories();
    setCategories(allCats);

    // 3. Check which FIXED categories are paid
    const statusMap: Record<string, boolean> = {};
    allCats.filter(c => c.type === CategoryType.FIXED).forEach(c => {
      statusMap[c.id] = db.isCategoryPaid(c.id, monthKey);
    });
    setPaidStatus(statusMap);

  }, [monthKey, lastRefresh]);

  const handleSaveIncome = () => {
    if (!amount) return;
    db.setIncomeForMonth(monthKey, parseInt(amount));
    setLastRefresh(Date.now());
    
    setSaveState('saved');
    setTimeout(() => setSaveState('idle'), 2000);
  };

  const handleQuickPay = (cat: Category) => {
    // 1. Determine Amount
    let payAmount = cat.defaultAmount;
    
    // If default is 0 (e.g. variable bill), ask user
    if (payAmount === 0) {
      const input = prompt(`Enter payment amount for ${cat.name}:`);
      if (!input) return; // Cancelled
      payAmount = parseFloat(input);
    }

    if (!payAmount || isNaN(payAmount)) return;

    // 2. Optimistic UI Update
    setPaidStatus(prev => ({ ...prev, [cat.id]: true }));

    // 3. Perform Transaction
    db.addTransaction({
      amount: payAmount,
      categoryId: cat.id,
      categoryName: cat.name,
      note: 'Bill Auto-pay',
      date: `${monthKey}-01` // Default to 1st of month for bills
    });
    
    // 4. Background Sync
    setLastRefresh(Date.now());
  };

  // Calculations
  const inputVal = parseInt(amount) || 0;
  const fixedCats = categories.filter(c => c.type === CategoryType.FIXED);
  
  const fixedTotal = fixedCats.reduce((sum, c) => sum + c.defaultAmount, 0);
  
  // Calculate total actually PAID so far
  const paidTotal = fixedCats
    .filter(c => paidStatus[c.id])
    .reduce((sum, c) => sum + c.defaultAmount, 0);

  const personalSpend = Math.max(0, inputVal - fixedTotal);

  return (
    <Layout>
      <div className="flex flex-col min-h-[80vh] space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2 py-4">
          <h1 className="text-xl font-medium text-monk-text-primary tracking-tight">
            Budget Planner
          </h1>
          <div className="flex justify-center">
            <MonthSelector />
          </div>
        </div>

        {/* Income Input */}
        <Card className="bg-gradient-to-b from-monk-card/10 to-monk-bg/50">
          <div className="space-y-6 py-2">
            <div className="space-y-2">
              <label className="block text-[10px] font-semibold text-monk-text-muted uppercase tracking-widest">
                Total Income ({monthKey})
              </label>
              <div className="relative group">
                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-monk-text-muted text-sm font-light transition-colors group-focus-within:text-monk-accent tracking-widest">AED</span>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-transparent border-b border-monk-border py-3 pl-12 text-3xl font-display font-light text-monk-text-primary placeholder-monk-text-muted/50 focus:outline-none focus:border-monk-accent transition-all"
                  placeholder="0"
                  data-private
                />
              </div>
            </div>

            <button 
              onClick={handleSaveIncome}
              disabled={saveState === 'saved'}
              className={`w-full group flex items-center justify-center gap-2 font-medium py-3 rounded-lg transition-all shadow-glow-sm 
                ${saveState === 'saved' 
                  ? 'bg-monk-success text-white cursor-default' 
                  : 'bg-monk-text-primary text-monk-bg hover:opacity-90 active:scale-[0.99]'
                }`}
            >
              {saveState === 'saved' ? (
                <>
                  <Check size={18} />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <span>Save Income</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </Card>

        {/* Bills Checklist */}
        <div className="space-y-3 animate-fade-in">
           <div className="flex justify-between items-end px-1">
             <h3 className="text-xs font-medium text-monk-text-secondary uppercase tracking-wider">
               Fixed Obligations
             </h3>
             <span className="text-[10px] text-monk-text-muted font-mono">
               {paidTotal > 0 && <span data-private>Paid: AED {paidTotal.toLocaleString()} / </span>} 
               <span data-private>Total: AED {fixedTotal.toLocaleString()}</span>
             </span>
           </div>
           
           <div className="flex flex-col gap-2">
             {fixedCats.length === 0 ? (
               <div className="p-4 rounded-xl border border-dashed border-monk-border/10 text-center">
                 <span className="text-xs text-monk-text-muted">No fixed categories set.</span>
               </div>
             ) : (
               fixedCats.map(cat => {
                 const isPaid = paidStatus[cat.id];
                 return (
                   <div 
                     key={cat.id} 
                     className={`group flex items-center justify-between p-3 rounded-xl border transition-all duration-300
                       ${isPaid 
                         ? 'bg-monk-success/5 border-monk-success/20' 
                         : 'bg-monk-card/5 border-monk-border/10 hover:bg-monk-card/10'
                       }`}
                   >
                     <div className="flex items-center gap-3 overflow-hidden">
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-inner border border-monk-border/10 ${isPaid ? 'bg-monk-success/10' : 'bg-monk-surface'}`}>
                         {cat.icon}
                       </div>
                       <div className="flex flex-col min-w-0">
                         <span className={`text-sm font-medium truncate ${isPaid ? 'text-monk-text-muted line-through decoration-monk-text-muted/50' : 'text-monk-text-primary'}`}>
                           {cat.name}
                         </span>
                         <span className="text-[10px] text-monk-text-muted font-mono" data-private>
                           AED {cat.defaultAmount.toLocaleString()}
                         </span>
                       </div>
                     </div>

                     <div>
                       {isPaid ? (
                         <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-monk-success/10 text-monk-success border border-monk-success/20">
                           <CheckCircle2 size={12} />
                           <span className="text-[9px] font-bold uppercase tracking-wider">Paid</span>
                         </div>
                       ) : (
                         <button 
                           onClick={() => handleQuickPay(cat)}
                           className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-monk-surface border border-monk-border/20 text-monk-text-muted hover:text-monk-text-primary hover:border-monk-accent/50 hover:shadow-glow-sm transition-all group-hover:bg-monk-bg"
                         >
                           <Circle size={12} />
                           <span className="text-[10px] font-medium">Pay</span>
                         </button>
                       )}
                     </div>
                   </div>
                 );
               })
             )}
           </div>
        </div>

        {/* Variable Remainder */}
        <div className="space-y-3 animate-fade-in pb-8">
           <h3 className="px-1 text-xs font-medium text-monk-text-secondary uppercase tracking-wider">
             Spending Allowance
           </h3>
           <div className={`p-5 rounded-2xl border backdrop-blur-sm flex justify-between items-center transition-colors shadow-lg ${personalSpend <= 0 ? 'bg-monk-error/5 border-monk-error/30' : 'bg-gradient-to-r from-monk-accent/10 to-monk-surface border-monk-accent/20'}`}>
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-full shadow-inner ${personalSpend <= 0 ? 'bg-monk-error/10 text-monk-error' : 'bg-monk-accent/10 text-monk-accent'}`}>
                  <Unlock size={16} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-monk-text-primary">Personal Spend</span>
                  <span className="text-[10px] text-monk-text-muted opacity-80">Remaining after bills</span>
                </div>
              </div>
              <span className="font-display text-lg font-semibold text-monk-text-primary tracking-tight" data-private>
                AED {personalSpend.toLocaleString()}
              </span>
           </div>
        </div>

      </div>
    </Layout>
  );
};
