import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Y2KLayout';
import { Card } from '../components/Y2KCard';
import { db } from '../services/db';
import { Category, CategoryType } from '../types';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

export const CategoriesPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🏷️');
  const [type, setType] = useState<CategoryType>(CategoryType.VARIABLE);
  const [limit, setLimit] = useState('');
  const [defaultAmt, setDefaultAmt] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = () => {
    setCategories(db.getCategories());
  };

  const handleEdit = (cat: Category) => {
    setEditId(cat.id);
    setName(cat.name);
    setIcon(cat.icon || '🏷️');
    setType(cat.type);
    setLimit(cat.monthlyLimit.toString());
    setDefaultAmt(cat.defaultAmount.toString());
    setIsEditing(true);
  };

  const handleNew = () => {
    setEditId(null);
    setName('');
    setIcon('🏷️');
    setType(CategoryType.VARIABLE);
    setLimit('');
    setDefaultAmt('');
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!name) return;

    const payload = {
      name,
      icon,
      type,
      monthlyLimit: parseFloat(limit) || 0,
      defaultAmount: parseFloat(defaultAmt) || 0,
    };

    if (editId) {
      db.updateCategory(editId, payload);
    } else {
      db.createCategory(payload);
    }

    setIsEditing(false);
    loadCategories();
  };

  const handleDelete = (id: string) => {
    if (confirm('Archive this category?')) {
      db.deleteCategory(id);
      loadCategories();
    }
  };

  if (isEditing) {
    return (
      <Layout>
        <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center">
            <h1 className="text-lg font-medium text-monk-text-primary">{editId ? 'Edit Category' : 'New Category'}</h1>
            <button onClick={() => setIsEditing(false)} aria-label="Close editor" className="p-2 rounded-full hover:bg-white/5 text-monk-text-muted hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <Card className="space-y-6 p-6">
            {/* Icon & Name */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-2 w-16">
                <label className="text-[10px] font-bold uppercase text-monk-text-muted">Icon</label>
                <input 
                  type="text" 
                  value={icon}
                  onChange={e => setIcon(e.target.value)}
                  className="w-full bg-monk-surface border-b border-monk-border py-2 text-center text-2xl focus:outline-none focus:border-monk-accent transition-colors rounded-t"
                  maxLength={2}
                />
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <label className="text-[10px] font-bold uppercase text-monk-text-muted">Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Groceries"
                  className="w-full bg-transparent border-b border-monk-border py-3 text-lg font-medium text-monk-text-primary focus:outline-none focus:border-monk-accent transition-colors placeholder-monk-text-muted/50"
                />
              </div>
            </div>

            {/* Type Toggle */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold uppercase text-monk-text-muted">Type</label>
              <div className="flex p-1 bg-monk-surface rounded-lg border border-monk-border">
                <button 
                  onClick={() => setType(CategoryType.VARIABLE)}
                  className={`flex-1 py-2 text-xs font-medium rounded transition-all ${type === CategoryType.VARIABLE ? 'bg-monk-accent text-white shadow-glow-sm' : 'text-monk-text-muted hover:text-monk-text-primary'}`}
                >
                  Variable
                </button>
                <button 
                  onClick={() => setType(CategoryType.FIXED)}
                  className={`flex-1 py-2 text-xs font-medium rounded transition-all ${type === CategoryType.FIXED ? 'bg-monk-accent text-white shadow-glow-sm' : 'text-monk-text-muted hover:text-monk-text-primary'}`}
                >
                  Fixed
                </button>
              </div>
              <p className="text-[10px] text-monk-text-muted mt-1">
                {type === CategoryType.FIXED ? 'Fixed bills that occur every month.' : 'Discretionary spending with a flexible limit.'}
              </p>
            </div>

            {/* Limits */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-bold uppercase text-monk-text-muted">Monthly Limit</label>
                 <div className="relative">
                   <span className="absolute left-0 top-1/2 -translate-y-1/2 text-xs text-monk-text-muted font-bold">AED</span>
                   <input 
                    type="number" 
                    value={limit}
                    onChange={e => setLimit(e.target.value)}
                    className="w-full bg-transparent border-b border-monk-border py-2 pl-8 font-mono text-monk-text-primary focus:outline-none focus:border-monk-accent"
                    placeholder="0"
                   />
                 </div>
              </div>
              <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-bold uppercase text-monk-text-muted">Default Amount</label>
                 <div className="relative">
                   <span className="absolute left-0 top-1/2 -translate-y-1/2 text-xs text-monk-text-muted font-bold">AED</span>
                   <input 
                    type="number" 
                    value={defaultAmt}
                    onChange={e => setDefaultAmt(e.target.value)}
                    className="w-full bg-transparent border-b border-monk-border py-2 pl-8 font-mono text-monk-text-primary focus:outline-none focus:border-monk-accent"
                    placeholder="Optional"
                   />
                 </div>
              </div>
            </div>

            <button 
              onClick={handleSave}
              className="w-full flex items-center justify-center gap-2 bg-monk-text-primary text-monk-bg font-medium py-3 rounded-lg hover:opacity-90 active:scale-[0.99] transition-all mt-4"
            >
              <Save size={16} />
              <span>Save Category</span>
            </button>

          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center px-1">
          <h1 className="text-xl font-medium text-monk-text-primary tracking-tight">Categories</h1>
          <button 
            onClick={handleNew}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-monk-surface border border-monk-border text-xs font-medium text-monk-text-primary hover:bg-monk-border/50 transition-colors"
          >
            <Plus size={14} />
            <span>New</span>
          </button>
        </div>

        <div className="grid gap-3">
          {categories.map(cat => (
            <div 
              key={cat.id}
              className="group flex items-center justify-between p-4 bg-monk-card/5 hover:bg-monk-card/10 border border-transparent hover:border-monk-border/20 rounded-xl transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-monk-surface flex items-center justify-center text-xl shadow-inner border border-monk-border/30">
                  {cat.icon || '🏷️'}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-monk-text-primary">{cat.name}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md ${cat.type === CategoryType.FIXED ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                      {cat.type}
                    </span>
                    <span className="text-[10px] text-monk-text-muted">Limit: AED {cat.monthlyLimit.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleEdit(cat)}
                  aria-label={`Edit ${cat.name}`}
                  className="p-2 rounded-lg hover:bg-white/10 text-monk-text-muted hover:text-white transition-colors"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(cat.id)}
                  aria-label={`Delete ${cat.name}`}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-monk-text-muted hover:text-red-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {categories.length === 0 && (
           <div className="text-center py-12 opacity-50">
             <p className="text-sm text-monk-text-muted">No categories found.</p>
           </div>
        )}
      </div>
    </Layout>
  );
};