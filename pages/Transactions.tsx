
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from '../components/Y2KLayout';
import { Card } from '../components/Y2KCard';
import { db } from '../services/db';
import { Category, Transaction } from '../types';
import { ChevronDown, FileText, Search, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const TransactionsPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [amount, setAmount] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setCategories(db.getCategories());
    setTransactions(db.getTransactions());
  }, []);

  const handleSubmit = () => {
    if (!amount || !selectedCat) return;
    
    const cat = categories.find(c => c.id === selectedCat);
    
    db.addTransaction({
      amount: parseFloat(amount),
      categoryId: selectedCat,
      categoryName: cat?.name,
      note,
      date: date
    });

    // Reset form
    setAmount('');
    setNote('');
    setTransactions(db.getTransactions());
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this transaction?')) {
      db.deleteTransaction(id);
      setTransactions(db.getTransactions());
    }
  };

  // Grouping Logic
  const groupedTransactions = useMemo(() => {
    const filtered = transactions.filter(t => {
      const searchLower = searchTerm.toLowerCase();
      return (
        t.categoryName?.toLowerCase().includes(searchLower) ||
        t.note?.toLowerCase().includes(searchLower) ||
        t.amount.toString().includes(searchLower)
      );
    });

    const groups: Record<string, Transaction[]> = {};
    
    filtered.forEach(tx => {
      const txDate = new Date(tx.date);
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      let key = tx.date;
      if (tx.date === today.toISOString().split('T')[0]) key = 'Today';
      else if (tx.date === yesterday.toISOString().split('T')[0]) key = 'Yesterday';
      else {
        key = txDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      }

      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    });

    return groups;
  }, [transactions, searchTerm]);

  return (
    <Layout>
      <div className="space-y-8">
        
        {/* Input Section */}
        <section className="space-y-3">
           <h2 className="text-sm font-medium text-monk-text-primary px-1">Log Expense</h2>
           <Card>
              <div className="flex flex-col gap-6">
                {/* Amount Input */}
                <div className="relative flex items-center border-b border-monk-border pb-2 group focus-within:border-monk-accent transition-colors">
                   <span className="text-xs font-bold text-monk-text-muted mr-3 group-focus-within:text-monk-accent transition-colors tracking-wider">AED</span>
                   <input 
                      type="number" 
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-transparent text-2xl font-display text-monk-text-primary placeholder-monk-text-muted/50 focus:outline-none"
                   />
                </div>

                {/* Grid for Date & Category */}
                <div className="grid grid-cols-2 gap-6">
                   {/* Category Select */}
                   <div className="relative flex items-center border-b border-monk-border pb-2">
                      <select 
                        value={selectedCat}
                        onChange={e => setSelectedCat(e.target.value)}
                        className="w-full bg-transparent text-sm text-monk-text-primary focus:outline-none appearance-none cursor-pointer py-1"
                        aria-label="Select Category"
                      >
                        <option value="" className="bg-monk-surface text-monk-text-muted">Category</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id} className="bg-monk-surface text-monk-text-primary">{c.name}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-0 text-monk-text-muted pointer-events-none" />
                   </div>

                   {/* Date Input */}
                   <div className="relative flex items-center border-b border-monk-border pb-2">
                      <input 
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="w-full bg-transparent text-sm text-monk-text-primary focus:outline-none py-1 [color-scheme:dark] light:[color-scheme:light]"
                        aria-label="Transaction Date"
                      />
                   </div>
                </div>

                {/* Note Input */}
                <div className="relative flex items-center border-b border-monk-border pb-2">
                   <FileText size={16} className="text-monk-text-muted mr-3" />
                   <input 
                     type="text" 
                     value={note}
                     onChange={e => setNote(e.target.value)}
                     placeholder="Optional note..."
                     className="w-full bg-transparent text-sm text-monk-text-primary placeholder-monk-text-muted/50 focus:outline-none"
                   />
                </div>

                <button 
                  onClick={handleSubmit}
                  disabled={!amount || !selectedCat}
                  className="w-full py-3 bg-monk-text-primary text-monk-bg text-sm font-medium rounded-lg hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-sm"
                >
                  Add Transaction
                </button>
              </div>
           </Card>
        </section>

        {/* History Section */}
        <section className="space-y-4 min-h-[300px]">
           <div className="flex items-center justify-between px-1 gap-4">
             <h2 className="text-sm font-medium text-monk-text-primary whitespace-nowrap">History</h2>
             
             {/* Search Bar */}
             <div className="relative flex-1 max-w-[200px]">
               <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-monk-text-muted" />
               <input 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full bg-monk-card/5 border border-monk-border/10 rounded-full py-1.5 pl-9 pr-3 text-xs text-monk-text-primary focus:outline-none focus:border-monk-border/30 transition-all placeholder-monk-text-muted/50"
               />
               {searchTerm && (
                 <button onClick={() => setSearchTerm('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-monk-text-muted hover:text-monk-text-primary">
                   <X size={12} />
                 </button>
               )}
             </div>
           </div>
           
           <div className="space-y-6">
             {Object.keys(groupedTransactions).length === 0 ? (
               <div className="text-center py-12 border border-dashed border-monk-border/10 rounded-xl">
                 <span className="text-xs text-monk-text-muted opacity-50">
                   {searchTerm ? 'No matches found.' : 'No transactions yet.'}
                 </span>
               </div>
             ) : (
               Object.entries(groupedTransactions).map(([dateKey, txs]: [string, Transaction[]]) => (
                 <div key={dateKey} className="space-y-2 animate-fade-in">
                    <h3 className="px-1 text-[10px] font-bold text-monk-text-muted uppercase tracking-widest sticky top-0 bg-monk-bg/80 backdrop-blur-md py-2 z-10">
                      {dateKey}
                    </h3>
                    <div className="space-y-2">
                      {txs.map(tx => (
                        <div key={tx.id} className="group relative flex items-center justify-between p-4 bg-monk-card/5 hover:bg-monk-card/10 border border-transparent hover:border-monk-border/20 rounded-xl transition-all overflow-hidden">
                            
                            <div className="flex flex-col gap-0.5 z-10">
                              <span className="text-sm font-medium text-monk-text-primary">{tx.categoryName}</span>
                              {tx.note && (
                                <span className="text-[10px] text-monk-text-muted truncate max-w-[180px]">{tx.note}</span>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 z-10">
                              <span className="text-sm font-display font-medium text-monk-text-primary" data-private>
                                AED {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </span>
                              
                              {/* Delete Action (Visible on Hover/Focus) */}
                              <button 
                                onClick={() => handleDelete(tx.id)}
                                className="p-2 -mr-2 rounded-lg text-monk-text-muted hover:text-monk-error hover:bg-monk-error/10 opacity-0 group-hover:opacity-100 transition-all"
                                aria-label="Delete transaction"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>

                        </div>
                      ))}
                    </div>
                 </div>
               ))
             )}
           </div>
        </section>

      </div>
    </Layout>
  );
};
