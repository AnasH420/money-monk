
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { SavingsGoal } from '../types';
import { db } from '../services/db';
import { X, ArrowRight, TrendingUp, Sparkles } from 'lucide-react';

interface SweepModalProps {
  remainingAmount: number;
  monthKey: string;
  onClose: () => void;
  onSweepComplete: () => void;
}

export const SweepModal: React.FC<SweepModalProps> = ({ remainingAmount, monthKey, onClose, onSweepComplete }) => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [sweepAmount, setSweepAmount] = useState(Math.floor(remainingAmount).toString());

  useEffect(() => {
    setGoals(db.getGoals());
  }, []);

  const handleSweep = () => {
    const amount = parseFloat(sweepAmount);
    if (!selectedGoalId || isNaN(amount) || amount <= 0) return;

    db.vibrate([10, 30, 10]); // Haptic feedback
    db.sweepToGoal(amount, selectedGoalId, monthKey);
    
    onSweepComplete();
  };

  const selectedGoal = goals.find(g => g.id === selectedGoalId);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-monk-bg/80 backdrop-blur-sm"
      />

      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        className="relative w-full max-w-sm bg-monk-surface border-t sm:border border-monk-border/10 sm:rounded-3xl p-6 shadow-2xl z-50 pb-10 sm:pb-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-medium text-monk-text-primary flex items-center gap-2">
              The Sweep <Sparkles size={18} className="text-monk-accent" />
            </h2>
            <p className="text-xs text-monk-text-muted">Give your unspent budget a purpose.</p>
          </div>
          <button onClick={onClose} className="p-2 bg-monk-card/5 rounded-full text-monk-text-muted hover:text-monk-text-primary">
            <X size={18} />
          </button>
        </div>

        {goals.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <p className="text-sm text-monk-text-muted">No Vault goals found.</p>
            <button onClick={() => window.location.hash = '#/vault'} className="text-xs font-bold text-monk-accent hover:underline">
              Create a Goal first
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Amount Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase text-monk-text-muted">Amount to Sweep</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-monk-text-muted">AED</span>
                <input 
                  type="number" 
                  value={sweepAmount} 
                  onChange={e => setSweepAmount(e.target.value)}
                  className="w-full bg-monk-card/5 border border-monk-border/10 rounded-xl py-4 pl-12 pr-4 text-2xl font-mono text-monk-text-primary focus:border-monk-accent focus:outline-none transition-colors" 
                  autoFocus
                />
              </div>
              <div className="flex justify-end">
                 <span className="text-[10px] text-monk-text-muted">Max available: AED {remainingAmount.toLocaleString()}</span>
              </div>
            </div>

            {/* Goal Selection */}
            <div className="space-y-2">
               <label className="text-[10px] font-bold uppercase text-monk-text-muted">Select Vault Goal</label>
               <div className="grid grid-cols-2 gap-3 max-h-[140px] overflow-y-auto pr-1 scrollbar-hide">
                 {goals.map(goal => (
                   <button
                     key={goal.id}
                     onClick={() => setSelectedGoalId(goal.id)}
                     className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${selectedGoalId === goal.id ? 'bg-monk-accent/10 border-monk-accent/50' : 'bg-monk-card/5 border-monk-border/10 hover:bg-monk-card/10'}`}
                   >
                     <div className="text-xl">{goal.icon}</div>
                     <div className="flex flex-col min-w-0">
                       <span className={`text-xs font-bold truncate ${selectedGoalId === goal.id ? 'text-monk-accent' : 'text-monk-text-primary'}`}>{goal.name}</span>
                       <span className="text-[10px] text-monk-text-muted truncate">Curr: {goal.currentAmount.toLocaleString()}</span>
                     </div>
                   </button>
                 ))}
               </div>
            </div>

            {/* Action Button */}
            <button 
              onClick={handleSweep}
              disabled={!selectedGoalId || !sweepAmount}
              className="w-full py-4 bg-monk-text-primary text-monk-bg font-bold rounded-xl flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-sm mt-2"
            >
              <span>Sweep to Vault</span>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
