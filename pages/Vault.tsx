
import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Y2KLayout';
import { Card } from '../components/Y2KCard';
import { db } from '../services/db';
import { SavingsGoal } from '../types';
import { Plus, Target, Trash2, Sparkles, X, ArrowRight, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const VaultPage = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  
  // Create Form State
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [icon, setIcon] = useState('🎯');

  // Deposit Modal State
  const [depositGoal, setDepositGoal] = useState<SavingsGoal | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = () => {
    setGoals(db.getGoals());
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !target) return;

    db.createGoal({
      name,
      targetAmount: parseFloat(target),
      icon,
    });

    setName('');
    setTarget('');
    setIcon('🎯');
    setIsCreating(false);
    loadGoals();
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this goal?')) {
      db.deleteGoal(id);
      loadGoals();
    }
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoal || !depositAmount) return;
    
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount <= 0) return;

    db.updateGoal(depositGoal.id, depositGoal.currentAmount + amount);
    
    setDepositGoal(null);
    setDepositAmount('');
    loadGoals();
  };

  return (
    <Layout>
      <div className="space-y-6">
        
        <div className="flex justify-between items-center px-1">
          <div>
            <h1 className="text-xl font-medium text-monk-text-primary tracking-tight">The Vault</h1>
            <p className="text-xs text-monk-text-muted mt-0.5">Savings & Goals</p>
          </div>
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-monk-text-primary text-monk-bg text-xs font-bold hover:opacity-90 transition-all shadow-glow-sm"
          >
            <Plus size={14} strokeWidth={3} />
            <span>New Goal</span>
          </button>
        </div>

        {/* Goals Grid */}
        <div className="grid gap-4 pb-24">
          {goals.length === 0 && !isCreating && (
             <div className="py-16 text-center border border-dashed border-monk-border/10 rounded-2xl">
               <Target size={32} className="mx-auto text-monk-text-muted opacity-30 mb-3" />
               <p className="text-sm text-monk-text-muted">No goals set yet.</p>
               <p className="text-[10px] text-monk-text-muted opacity-50 mt-1">Create a goal to start saving.</p>
             </div>
          )}

          <AnimatePresence>
            {goals.map(goal => {
              const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
              const isCompleted = percentage >= 100;

              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group relative bg-monk-card/5 border border-monk-border/10 rounded-2xl overflow-hidden transition-all hover:border-monk-border/20"
                >
                  {/* Background Progress Fill */}
                  <div 
                    className={`absolute bottom-0 left-0 w-full transition-all duration-1000 ease-out opacity-10 ${isCompleted ? 'bg-monk-success' : 'bg-monk-accent'}`}
                    style={{ height: `${percentage}%` }}
                  />
                  
                  <div className="relative p-5 space-y-4 z-10">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div 
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-inner border border-white/5 ${isCompleted ? 'bg-monk-success/20 text-monk-success' : 'bg-monk-surface'}`}
                          style={!isCompleted ? { color: goal.color, backgroundColor: `${goal.color}15` } : undefined}
                        >
                          {goal.icon}
                        </div>
                        <div>
                          <h3 className="text-sm font-medium text-monk-text-primary">{goal.name}</h3>
                          <span className="text-[10px] text-monk-text-muted" data-private>Target: AED {goal.targetAmount.toLocaleString()}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDelete(goal.id)}
                        className="p-2 text-monk-text-muted hover:text-monk-error transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-end">
                        <span className="text-2xl font-display font-semibold text-monk-text-primary tracking-tight" data-private>
                          AED {goal.currentAmount.toLocaleString()}
                        </span>
                        <span className={`text-xs font-bold ${isCompleted ? 'text-monk-success' : 'text-monk-accent'}`}>
                          {percentage.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-monk-surface border border-monk-border/10 rounded-full overflow-hidden">
                         <motion.div 
                           initial={{ width: 0 }}
                           animate={{ width: `${percentage}%` }}
                           transition={{ duration: 1.5, ease: "easeOut" }}
                           className={`h-full rounded-full shadow-[0_0_10px_currentColor] ${isCompleted ? 'bg-monk-success text-monk-success' : 'text-monk-accent bg-monk-accent'}`}
                         />
                      </div>
                    </div>

                    <div className="pt-2">
                      <button 
                        onClick={() => {
                          setDepositGoal(goal);
                          setDepositAmount('');
                        }}
                        className="w-full py-2.5 bg-monk-card/10 hover:bg-monk-text-primary hover:text-monk-bg border border-monk-border/10 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                      >
                         {isCompleted ? <Sparkles size={14} /> : <Plus size={14} />}
                         <span>{isCompleted ? 'Goal Reached!' : 'Add Funds'}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Create Modal */}
        <AnimatePresence>
          {isCreating && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCreating(false)}
                className="absolute inset-0 bg-monk-bg/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="relative w-full max-w-sm bg-monk-surface border-t sm:border border-monk-border/10 sm:rounded-3xl p-6 shadow-2xl z-50 pb-10 sm:pb-6"
              >
                <div className="flex justify-between items-center mb-6">
                   <h2 className="text-lg font-medium text-monk-text-primary">New Savings Goal</h2>
                   <button onClick={() => setIsCreating(false)} className="p-2 bg-monk-card/5 rounded-full text-monk-text-muted hover:text-monk-text-primary">
                     <X size={18} />
                   </button>
                </div>
                
                <form onSubmit={handleCreate} className="space-y-5">
                   <div className="flex gap-4">
                      <div className="w-16 space-y-2">
                         <label className="text-[10px] font-bold uppercase text-monk-text-muted">Icon</label>
                         <input 
                           type="text" 
                           value={icon} 
                           onChange={e => setIcon(e.target.value)}
                           className="w-full bg-monk-card/5 border border-monk-border/10 rounded-xl py-3 text-center text-xl focus:border-monk-accent focus:outline-none transition-colors" 
                           maxLength={2}
                         />
                      </div>
                      <div className="flex-1 space-y-2">
                         <label className="text-[10px] font-bold uppercase text-monk-text-muted">Goal Name</label>
                         <input 
                           type="text" 
                           value={name} 
                           onChange={e => setName(e.target.value)}
                           placeholder="e.g. New Laptop"
                           className="w-full bg-monk-card/5 border border-monk-border/10 rounded-xl py-3 px-4 text-sm text-monk-text-primary focus:border-monk-accent focus:outline-none transition-colors placeholder-monk-text-muted/40" 
                           autoFocus
                         />
                      </div>
                   </div>
                   
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase text-monk-text-muted">Target Amount</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-monk-text-muted">AED</span>
                        <input 
                          type="number" 
                          value={target} 
                          onChange={e => setTarget(e.target.value)}
                          placeholder="0"
                          className="w-full bg-monk-card/5 border border-monk-border/10 rounded-xl py-3 pl-12 pr-4 font-mono text-monk-text-primary focus:border-monk-accent focus:outline-none transition-colors" 
                        />
                      </div>
                   </div>

                   <button 
                     type="submit"
                     disabled={!name || !target}
                     className="w-full py-3.5 bg-monk-text-primary text-monk-bg font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     <span>Create Goal</span>
                     <ArrowRight size={16} />
                   </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Deposit Modal */}
        <AnimatePresence>
          {depositGoal && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDepositGoal(null)}
                className="absolute inset-0 bg-monk-bg/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                className="relative w-full max-w-sm bg-monk-surface border-t sm:border border-monk-border/10 sm:rounded-3xl p-6 shadow-2xl z-50 pb-10 sm:pb-6"
              >
                <div className="flex justify-between items-center mb-6">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-monk-card/5 flex items-center justify-center text-lg border border-monk-border/10">
                         {depositGoal.icon}
                      </div>
                      <div>
                        <h2 className="text-lg font-medium text-monk-text-primary">Add Funds</h2>
                        <p className="text-xs text-monk-text-muted">{depositGoal.name}</p>
                      </div>
                   </div>
                   <button onClick={() => setDepositGoal(null)} className="p-2 bg-monk-card/5 rounded-full text-monk-text-muted hover:text-monk-text-primary">
                     <X size={18} />
                   </button>
                </div>
                
                <form onSubmit={handleDepositSubmit} className="space-y-5">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase text-monk-text-muted">Deposit Amount</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-monk-text-muted">AED</span>
                        <input 
                          type="number" 
                          value={depositAmount} 
                          onChange={e => setDepositAmount(e.target.value)}
                          placeholder="0"
                          className="w-full bg-monk-card/5 border border-monk-border/10 rounded-xl py-4 pl-12 pr-4 text-xl font-mono text-monk-text-primary focus:border-monk-accent focus:outline-none transition-colors" 
                          autoFocus
                        />
                      </div>
                   </div>

                   <button 
                     type="submit"
                     disabled={!depositAmount}
                     className="w-full py-3.5 bg-monk-text-primary text-monk-bg font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     <TrendingUp size={16} />
                     <span>Deposit Funds</span>
                   </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
};
