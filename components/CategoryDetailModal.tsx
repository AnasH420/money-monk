
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Category, Transaction } from '../types';
import { db } from '../services/db';
import { X, Trash2, Plus, ArrowRight } from 'lucide-react';

interface CategoryDetailModalProps {
  category: Category;
  monthKey: string;
  onClose: () => void;
  onUpdate: () => void; // Trigger dashboard refresh
}

export const CategoryDetailModal: React.FC<CategoryDetailModalProps> = ({ category, monthKey, onClose, onUpdate }) => {
  const [history, setHistory] = useState<Transaction[]>([]);
  const [quickAmount, setQuickAmount] = useState('');
  const [quickNote, setQuickNote] = useState('');

  useEffect(() => {
    loadHistory();
  }, [category.id, monthKey]);

  const loadHistory = () => {
    const txs = db.getTransactionsForCategory(category.id, monthKey);
    setHistory(txs);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAmount) return;

    db.addTransaction({
      amount: parseFloat(quickAmount),
      categoryId: category.id,
      categoryName: category.name,
      note: quickNote,
      date: new Date().toISOString().split('T')[0] // Today
    });

    setQuickAmount('');
    setQuickNote('');
    loadHistory();
    onUpdate();
  };

  const handleDeleteTx = (id: string) => {
    if (confirm('Delete this transaction?')) {
      db.deleteTransaction(id);
      loadHistory();
      onUpdate();
    }
  };

  const percentage = Math.min(category.usageRatio || 0, 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-monk-bg/80 backdrop-blur-sm"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-sm bg-monk-surface/90 border border-monk-border/10 rounded-3xl shadow-2xl shadow-black/50 overflow-hidden flex flex-col max-h-[80vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-monk-border/10 bg-monk-card/5">
          <div className="flex items-center gap-4">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/5"
              style={{ backgroundColor: `${category.color}20`, color: category.color }}
            >
              {category.icon || '🏷️'}
            </div>
            <div className="flex flex-col">
              <h2 className="text-lg font-medium text-monk-text-primary">{category.name}</h2>
              <div className="flex items-baseline gap-1.5 text-xs font-mono text-monk-text-muted">
                 <span className="text-monk-text-primary">AED {(category.spent || 0).toLocaleString()}</span>
                 <span>/</span>
                 <span>{category.monthlyLimit.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-monk-text-muted hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar (prominent) */}
        <div className="relative h-1.5 bg-monk-bg w-full">
          <div 
            className="h-full transition-all duration-500 shadow-[0_0_15px_currentColor]"
            style={{ width: `${percentage}%`, backgroundColor: category.color }}
          />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Quick Add Form */}
          <form onSubmit={handleQuickAdd} className="space-y-3">
            <label className="text-[10px] font-bold uppercase tracking-widest text-monk-text-muted">Quick Add Expense</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-monk-text-muted">AED</span>
                <input 
                  type="number" 
                  value={quickAmount}
                  onChange={e => setQuickAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-monk-card/5 border border-monk-border/10 rounded-xl py-3 pl-9 pr-3 text-sm font-medium text-monk-text-primary focus:outline-none focus:border-monk-accent/50 transition-colors"
                  autoFocus
                />
              </div>
              <button 
                type="submit"
                disabled={!quickAmount}
                className="bg-monk-text-primary text-monk-bg w-12 rounded-xl flex items-center justify-center hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-glow-sm"
              >
                <ArrowRight size={18} />
              </button>
            </div>
            <input 
              type="text" 
              value={quickNote}
              onChange={e => setQuickNote(e.target.value)}
              placeholder="Optional note..."
              className="w-full bg-transparent border-b border-monk-border/10 py-1 text-xs text-monk-text-primary placeholder-monk-text-muted/50 focus:outline-none focus:border-monk-border/30"
            />
          </form>

          {/* History List */}
          <div className="space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-monk-text-muted">Recent History</h3>
            {history.length === 0 ? (
              <div className="text-center py-4 opacity-30 text-xs text-monk-text-muted">No transactions this month.</div>
            ) : (
              <div className="space-y-2">
                {history.map(tx => (
                  <div key={tx.id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-monk-card/5 border border-transparent hover:border-monk-border/10 transition-colors">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-monk-text-primary">
                        {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      {tx.note && <span className="text-[10px] text-monk-text-muted truncate max-w-[150px]">{tx.note}</span>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-mono font-medium text-monk-text-primary">AED {tx.amount.toLocaleString()}</span>
                      <button 
                        onClick={() => handleDeleteTx(tx.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-monk-text-muted hover:text-monk-error transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
};
