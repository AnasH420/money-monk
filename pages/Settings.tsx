
import React, { useRef, useState, useEffect } from 'react';
import { Layout } from '../components/Y2KLayout';
import { Card } from '../components/Y2KCard';
import { db } from '../services/db';
import { Download, Upload, FileSpreadsheet, AlertTriangle, ChevronRight, Palette, Check } from 'lucide-react';

const THEMES = [
  { name: 'Sapphire', color: '96 165 250', hex: '#60A5FA' }, // Default Blue
  { name: 'Amethyst', color: '192 132 252', hex: '#C084FC' }, // Purple
  { name: 'Emerald',  color: '52 211 153',  hex: '#34D399' }, // Green
  { name: 'Rose',     color: '251 113 133', hex: '#FB7185' }, // Pink/Red
  { name: 'Amber',    color: '251 191 36',  hex: '#FBBF24' }, // Gold
  { name: 'Obsidian', color: '148 163 184', hex: '#94A3B8' }, // Slate/Mono
];

export const SettingsPage = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentTheme, setCurrentTheme] = useState(db.getTheme());

  const handleThemeChange = (rgb: string) => {
    setCurrentTheme(rgb);
    db.setTheme(rgb);
    // Hot-swap without reload
    document.documentElement.style.setProperty('--accent', rgb);
  };

  const handleExport = () => {
    const data = db.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `money-monk-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCSVExport = () => {
    const csv = db.exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `money-monk-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const success = db.importData(content);
        if (success) {
          alert('Data restored successfully. App will reload.');
          window.location.reload();
        } else {
          alert('Failed to import data. Invalid file format.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm('⚠️ ARE YOU SURE?\n\nThis will permanently delete all your transactions and settings. This cannot be undone.')) {
      db.resetData();
      window.location.href = '/';
    }
  };

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in">
        <div className="px-1">
          <h1 className="text-xl font-medium text-monk-text-primary tracking-tight">Settings</h1>
          <p className="text-xs text-monk-text-muted mt-1">Manage your local data</p>
        </div>

        <div className="space-y-6">
          
          {/* Appearance Section */}
          <section className="space-y-3">
             <h2 className="text-[10px] font-bold uppercase tracking-widest text-monk-text-muted px-1">The Aura</h2>
             <Card className="p-4 space-y-4">
                <div className="flex items-center gap-3 mb-2">
                   <div className="w-8 h-8 rounded-full bg-monk-surface flex items-center justify-center text-monk-accent border border-monk-border/20">
                      <Palette size={14} />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-sm font-medium text-monk-text-primary">Accent Color</span>
                      <span className="text-[10px] text-monk-text-muted">Choose your financial energy</span>
                   </div>
                </div>
                <div className="grid grid-cols-6 gap-2">
                   {THEMES.map(theme => (
                     <button
                       key={theme.name}
                       onClick={() => handleThemeChange(theme.color)}
                       className="group relative aspect-square rounded-full border border-white/10 flex items-center justify-center transition-transform active:scale-90"
                       style={{ backgroundColor: theme.hex }}
                       aria-label={`Set theme to ${theme.name}`}
                     >
                       {currentTheme === theme.color && (
                         <Check size={14} className="text-white drop-shadow-md" />
                       )}
                     </button>
                   ))}
                </div>
             </Card>
          </section>

          {/* Backup Section */}
          <section className="space-y-2">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-monk-text-muted px-1">Data Backup</h2>
            <Card className="space-y-0 p-0 overflow-hidden">
              
              <button 
                onClick={handleExport}
                className="w-full flex items-center justify-between p-4 hover:bg-monk-text-primary/5 transition-colors border-b border-monk-border/10 group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-monk-surface flex items-center justify-center text-monk-text-primary border border-monk-border/20">
                    <Download size={14} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-monk-text-primary">Export Backup</span>
                    <span className="text-[10px] text-monk-text-muted">Download all data as JSON</span>
                  </div>
                </div>
                <ChevronRight size={14} className="text-monk-text-muted group-hover:text-monk-text-primary transition-colors" />
              </button>

              <button 
                onClick={handleCSVExport}
                className="w-full flex items-center justify-between p-4 hover:bg-monk-text-primary/5 transition-colors border-b border-monk-border/10 group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-monk-surface flex items-center justify-center text-monk-success border border-monk-border/20">
                    <FileSpreadsheet size={14} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-monk-text-primary">Export CSV</span>
                    <span className="text-[10px] text-monk-text-muted">Transactions for Excel/Numbers</span>
                  </div>
                </div>
                <ChevronRight size={14} className="text-monk-text-muted group-hover:text-monk-text-primary transition-colors" />
              </button>

              <button 
                onClick={handleImportClick}
                className="w-full flex items-center justify-between p-4 hover:bg-monk-text-primary/5 transition-colors group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-monk-surface flex items-center justify-center text-monk-text-primary border border-monk-border/20">
                    <Upload size={14} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-monk-text-primary">Import Backup</span>
                    <span className="text-[10px] text-monk-text-muted">Restore from a file</span>
                  </div>
                </div>
                <ChevronRight size={14} className="text-monk-text-muted group-hover:text-monk-text-primary transition-colors" />
              </button>
              
              {/* Hidden Input */}
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".json"
                className="hidden"
              />
            </Card>
          </section>

          {/* Danger Zone */}
          <section className="space-y-2 pt-4">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-monk-error px-1">Danger Zone</h2>
            <Card className="bg-monk-error/5 border-monk-error/20 p-0 overflow-hidden">
              <button 
                onClick={handleReset}
                className="w-full flex items-center justify-between p-4 hover:bg-monk-error/10 transition-colors group text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-monk-bg flex items-center justify-center text-monk-error border border-monk-error/30">
                    <AlertTriangle size={14} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-monk-error">Reset App</span>
                    <span className="text-[10px] text-monk-error/70">Wipe all data and start over</span>
                  </div>
                </div>
              </button>
            </Card>
          </section>

        </div>

        <div className="text-center py-8">
           <p className="text-[10px] text-monk-text-muted/50">Money Monk v1.0 (Local)</p>
        </div>

      </div>
    </Layout>
  );
};