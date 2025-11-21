
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowRight, Command, Zap, Wallet, LayoutGrid, Settings as SettingsIcon, Home, Vault } from 'lucide-react';
import { db } from '../services/db';
import { Category } from '../types';

interface OmniBarProps {
  isOpen: boolean;
  onClose: () => void;
}

type ResultType = 'action' | 'navigation' | 'transaction';

interface OmniResult {
  id: string;
  type: ResultType;
  label: string;
  subLabel?: string;
  icon: React.ReactNode;
  action: () => void;
  score?: number; // Match relevance
}

export const OmniBar: React.FC<OmniBarProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCategories(db.getCategories());
      setQuery('');
      setActiveIndex(0);
    }
  }, [isOpen]);

  // The Brain: Parse the query into actionable results
  const results = useMemo<OmniResult[]>(() => {
    if (!query) return [];

    const cleanQuery = query.toLowerCase().trim();
    const list: OmniResult[] = [];

    // 1. Smart Transaction Parsing (Regex: "category amount" or "amount category")
    // Try to find a number in the string
    const amountMatch = cleanQuery.match(/(\d+(\.\d+)?)/);
    const amount = amountMatch ? parseFloat(amountMatch[0]) : null;
    
    // Remove the amount from query to find category name
    // FIX: Explicitly check amountMatch exists before accessing [0] to satisfy TS and runtime safety
    const textPart = (amount !== null && amountMatch) 
      ? cleanQuery.replace(amountMatch[0], '').trim() 
      : cleanQuery;

    if (amount && textPart) {
      // We have amount + text -> Look for matching category
      const matchedCat = categories.find(c => c.name.toLowerCase().includes(textPart));
      
      if (matchedCat) {
        list.push({
          id: 'quick-tx',
          type: 'transaction',
          label: `Add AED ${amount} to ${matchedCat.name}`,
          subLabel: 'Create transaction immediately',
          icon: <Zap size={18} className="text-monk-accent" />,
          action: () => {
            db.addTransaction({
              amount: amount,
              categoryId: matchedCat.id,
              categoryName: matchedCat.name,
              note: 'Omni Quick Add',
              date: new Date().toISOString().split('T')[0]
            });
            db.vibrate(10);
            onClose();
            // Force refresh hack (in a real app use context)
            window.location.reload(); 
          }
        });
      }
    }

    // 2. Navigation Matches
    const navItems = [
      { label: 'Go to Dashboard', path: '/', icon: <Home size={18} /> },
      { label: 'Go to Income', path: '/income', icon: <Wallet size={18} /> },
      { label: 'Go to Transactions', path: '/transactions', icon: <ArrowRight size={18} /> },
      { label: 'Go to Categories', path: '/categories', icon: <LayoutGrid size={18} /> },
      { label: 'Go to Vault', path: '/vault', icon: <Vault size={18} /> },
      { label: 'Go to Settings', path: '/settings', icon: <SettingsIcon size={18} /> },
    ];

    navItems.forEach(nav => {
      if (nav.label.toLowerCase().includes(cleanQuery)) {
        list.push({
          id: `nav-${nav.path}`,
          type: 'navigation',
          label: nav.label,
          icon: nav.icon,
          action: () => {
            navigate(nav.path);
            onClose();
          }
        });
      }
    });

    // 3. System Actions
    if ('privacy'.includes(cleanQuery)) {
      const current = db.getPrivacyMode();
      list.push({
        id: 'action-privacy',
        type: 'action',
        label: current ? 'Disable Privacy Mode' : 'Enable Privacy Mode',
        icon: <SettingsIcon size={18} />,
        action: () => {
          db.setPrivacyMode(!current);
          // Force layout update
          window.location.reload();
        }
      });
    }

    return list.slice(0, 5); // Limit results
  }, [query, categories, navigate, onClose]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[activeIndex]) {
        results[activeIndex].action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] px-4">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-monk-bg/60 backdrop-blur-sm"
          />

          {/* Bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-lg bg-monk-surface/90 border border-monk-border/20 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden backdrop-blur-xl"
          >
            {/* Input */}
            <div className="flex items-center px-4 py-4 border-b border-monk-border/10">
              <Search size={20} className="text-monk-text-muted" />
              <input 
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type 'Coffee 20' or 'Vault'..."
                className="flex-1 bg-transparent border-none outline-none text-lg px-3 text-monk-text-primary placeholder-monk-text-muted/40"
                autoFocus
              />
              <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded bg-monk-border/10 border border-monk-border/10">
                <span className="text-[10px] font-bold text-monk-text-muted">ESC</span>
              </div>
            </div>

            {/* Results */}
            <div className="max-h-[300px] overflow-y-auto p-2 space-y-1">
              {results.length === 0 && query ? (
                <div className="py-8 text-center text-monk-text-muted/50 text-sm">
                  No matches found. Try "Amount Category"
                </div>
              ) : !query ? (
                <div className="py-8 text-center text-monk-text-muted/30 text-xs">
                  <Command size={24} className="mx-auto mb-2 opacity-50" />
                  <p>The Omni</p>
                  <p className="opacity-70">Smart Actions & Navigation</p>
                </div>
              ) : (
                results.map((res, idx) => (
                  <button
                    key={res.id}
                    onClick={res.action}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                      idx === activeIndex 
                        ? 'bg-monk-accent/10 text-monk-text-primary border border-monk-accent/20' 
                        : 'text-monk-text-muted hover:bg-monk-card/5 border border-transparent'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${idx === activeIndex ? 'text-monk-accent bg-monk-accent/10' : 'bg-monk-surface'}`}>
                      {res.icon}
                    </div>
                    <div className="flex flex-col">
                      <span className={`text-sm font-medium ${idx === activeIndex ? 'text-monk-accent' : ''}`}>{res.label}</span>
                      {res.subLabel && <span className="text-[10px] opacity-70">{res.subLabel}</span>}
                    </div>
                    {idx === activeIndex && (
                      <ArrowRight size={16} className="ml-auto text-monk-accent" />
                    )}
                  </button>
                ))
              )}
            </div>
            
            <div className="px-4 py-2 bg-monk-bg/30 border-t border-monk-border/5 flex justify-between items-center">
               <span className="text-[9px] text-monk-text-muted">Pro Tip: Type numbers first for quick adds</span>
               <span className="text-[9px] text-monk-text-muted">Money Monk v1.0</span>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
