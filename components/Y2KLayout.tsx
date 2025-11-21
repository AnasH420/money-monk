
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, WalletCards, Plus, Home, Settings, Vault, Bell, Eye, EyeOff, Search } from 'lucide-react';
import { MoneyMonkLogo } from './MoneyMonkLogo';
import { InsightsPanel } from './InsightsPanel';
import { OmniBar } from './OmniBar';
import { db } from '../services/db';

const getGreeting = (name: string) => {
  const hour = new Date().getHours();
  if (hour < 5) return `Late night, ${name}`;
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 18) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const greeting = getGreeting('Anas');
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);
  const [isOmniOpen, setIsOmniOpen] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);

  useEffect(() => {
    setPrivacyMode(db.getPrivacyMode());

    // Keyboard Shortcut for Omni (Cmd+K)
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOmniOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const togglePrivacy = () => {
    const newState = !privacyMode;
    setPrivacyMode(newState);
    db.setPrivacyMode(newState);
  };

  return (
    <div className={`min-h-screen w-full bg-monk-bg flex items-center justify-center p-4 sm:p-8 font-sans selection:bg-monk-accent/30 ${privacyMode ? 'privacy-mode' : ''}`}>
      
      <InsightsPanel isOpen={isInsightsOpen} onClose={() => setIsInsightsOpen(false)} />
      <OmniBar isOpen={isOmniOpen} onClose={() => setIsOmniOpen(false)} />

      {/* 1. Global Ambient Background (The Void) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-[radial-gradient(circle,rgb(var(--accent)/0.1)_0%,transparent_70%)] blur-3xl opacity-50" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-[radial-gradient(circle,rgb(var(--card)/0.03)_0%,transparent_60%)] blur-3xl opacity-50" />
      </div>

      {/* 2. The "Glass Shell" Container */}
      <div className="relative w-full max-w-[420px] h-[850px] max-h-[95vh] bg-monk-surface/80 backdrop-blur-2xl border border-monk-border/10 rounded-[32px] shadow-2xl flex flex-col overflow-hidden ring-1 ring-monk-border/10">
        
        {/* Decorative Light Reflection on top edge */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-monk-text-primary/20 to-transparent" />

        {/* Header: Sleek Navbar */}
        <header className="flex-none h-20 px-6 flex items-center justify-between border-b border-monk-border/5 bg-monk-surface/50 backdrop-blur-md z-20 gap-4">
          <div className="flex items-center gap-3.5 group cursor-default min-w-0">
            <div className="flex-none w-10 h-10 rounded-xl bg-gradient-to-b from-monk-surface to-monk-card/5 border border-monk-border/10 flex items-center justify-center shadow-lg shadow-black/5 ring-1 ring-white/5 group-hover:ring-monk-accent/20 transition-all duration-500 overflow-hidden">
              <MoneyMonkLogo className="w-7 h-7" />
            </div>
            <div className="flex flex-col justify-center gap-0.5 min-w-0">
              <span className="font-display font-semibold text-sm tracking-tight text-monk-text-primary truncate">
                {greeting}
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-monk-text-muted tracking-wide truncate">
                Here's your budget overview
              </span>
            </div>
          </div>
          
          {/* Right-side actions */}
          <div className="flex-none flex items-center gap-1">
            <button 
              onClick={() => setIsOmniOpen(true)}
              aria-label="Search"
              className="w-9 h-9 rounded-full flex items-center justify-center text-monk-text-muted hover:text-monk-text-primary hover:bg-monk-card/5 transition-all"
            >
              <Search size={18} />
            </button>

            <button 
              onClick={togglePrivacy}
              aria-label="Toggle Privacy Mode"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${privacyMode ? 'text-monk-text-primary bg-monk-border/10' : 'text-monk-text-muted hover:text-monk-text-primary hover:bg-monk-card/5'}`}
            >
              {privacyMode ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>

            <button 
              onClick={() => setIsInsightsOpen(true)}
              aria-label="Notifications"
              className="w-9 h-9 rounded-full flex items-center justify-center text-monk-text-muted hover:text-monk-text-primary hover:bg-monk-card/5 transition-all relative"
            >
              <Bell size={18} />
              {/* Simple dot for now, implies active system */}
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-monk-error rounded-full border border-monk-surface" />
            </button>
          </div>
        </header>

        {/* Main Content Scroll Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-8 pb-32 scrollbar-hide">
          {children}
        </main>

        {/* Floating Dock */}
        <nav className="absolute bottom-8 left-0 right-0 z-30 flex justify-center pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-1 p-1.5 rounded-full bg-monk-surface/90 backdrop-blur-xl border border-monk-border/10 shadow-xl shadow-black/20 ring-1 ring-monk-border/10 transition-transform duration-300 hover:scale-105">
            
            <NavLink to="/" icon={<Home size={18} />} label="Home" />
            <NavLink to="/income" icon={<WalletCards size={18} />} label="Income" />
            
            <div className="mx-1">
              <Link 
                to="/transactions" 
                aria-label="Add Transaction"
                className="group flex items-center justify-center w-12 h-12 rounded-full bg-monk-text-primary text-monk-bg hover:scale-105 active:scale-95 transition-all duration-300 shadow-lg shadow-black/20"
              >
                <Plus size={22} strokeWidth={2.5} className="group-hover:rotate-90 transition-transform duration-300" />
              </Link>
            </div>

            <NavLink to="/vault" icon={<Vault size={18} />} label="Vault" />
            <NavLink to="/categories" icon={<LayoutGrid size={18} />} label="Categories" />
            
          </div>
        </nav>

      </div>
    </div>
  );
};

const NavLink: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      aria-label={label}
      className={`
        relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500
        ${isActive 
          ? 'text-monk-text-primary bg-monk-border/10 shadow-inner border border-monk-border/10' 
          : 'text-monk-text-muted hover:text-monk-text-primary hover:bg-monk-border/5'
        }
      `}
    >
      {icon}
      {isActive && (
        <span className="absolute -bottom-1 w-1 h-1 rounded-full bg-monk-text-primary shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
      )}
    </Link>
  );
};
