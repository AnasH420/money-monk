
import { Category, CategoryType, Transaction, BudgetStatus, SavingsGoal, Insight } from '../types';

const STORAGE_KEY = 'money_monk_v1_beta';
const PRIVACY_KEY = 'money_monk_privacy_mode';
const THEME_KEY = 'money_monk_theme';

// 1. Seed Data
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_loan', name: 'Loan', icon: '🏦', type: CategoryType.FIXED, defaultAmount: 5500, monthlyLimit: 5500, isActive: true, sortOrder: 1, color: '#60A5FA' }, // Blue
  { id: 'cat_fam', name: 'Family', icon: '👨‍👩‍👧', type: CategoryType.FIXED, defaultAmount: 2000, monthlyLimit: 2000, isActive: true, sortOrder: 2, color: '#C084FC' }, // Purple
  { id: 'cat_gym', name: 'Gym', icon: '💪', type: CategoryType.FIXED, defaultAmount: 210, monthlyLimit: 210, isActive: true, sortOrder: 3, color: '#34D399' }, // Emerald
  { id: 'cat_cig', name: 'Cigarettes', icon: '🚬', type: CategoryType.FIXED, defaultAmount: 390, monthlyLimit: 390, isActive: true, sortOrder: 4, color: '#F87171' }, // Red
  { id: 'cat_cof', name: 'Coffee', icon: '☕', type: CategoryType.FIXED, defaultAmount: 250, monthlyLimit: 250, isActive: true, sortOrder: 5, color: '#FBBF24' }, // Amber
  { id: 'cat_sav', name: 'Savings', icon: '🐷', type: CategoryType.FIXED, defaultAmount: 6500, monthlyLimit: 6500, isActive: true, sortOrder: 6, color: '#2DD4BF' }, // Teal
  { id: 'cat_pers', name: 'Personal Spend', icon: '✨', type: CategoryType.VARIABLE, defaultAmount: 0, monthlyLimit: 0, isActive: true, sortOrder: 99, color: '#818CF8' }, // Indigo
];

const FALLBACK_COLORS = ['#60A5FA', '#C084FC', '#34D399', '#F87171', '#FBBF24', '#2DD4BF', '#818CF8', '#F472B6'];

// Helper: Calculate Status
const calculateStatus = (type: CategoryType, spent: number, limit: number): BudgetStatus => {
  // Zero spend logic
  if (spent === 0) {
    if (type === CategoryType.FIXED) {
      return { label: 'Planned', tone: 'neutral' };
    }
    return { label: 'Available', tone: 'neutral' };
  }

  // Fixed Category Logic
  if (type === CategoryType.FIXED) {
    if (spent > limit) return { label: 'Over budget', tone: 'danger' };
    if (spent === limit) return { label: 'Paid', tone: 'neutral' };
    // spent > 0 && spent < limit
    return { label: 'In progress', tone: 'neutral' };
  }

  // Variable Category Logic
  if (limit === 0) {
    // If limit is 0 (and we spent money), it's over budget
    return { label: 'Over budget', tone: 'danger' };
  }

  const ratio = spent / limit;
  if (ratio > 1.0) return { label: 'Over budget', tone: 'danger' };
  if (ratio >= 0.7) return { label: 'Getting tight', tone: 'warning' };
  return { label: 'On track', tone: 'positive' };
};

export const db = {
  init: (): void => {
    if (typeof window === 'undefined') return;
    const existing = localStorage.getItem(STORAGE_KEY);
    
    if (!existing) {
      const seedData = {
        incomes: {}, // New format: "YYYY-MM": number
        categories: DEFAULT_CATEGORIES,
        transactions: [],
        goals: [],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    } else {
      // Migration: Convert old `income` object to `incomes` map if needed
      const data = JSON.parse(existing);
      if (data.income && !data.incomes) {
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
        data.incomes = { [currentMonth]: data.income.amount || 0 };
        delete data.income;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
      // Ensure goals array exists
      if (!data.goals) {
        data.goals = [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
    }
  },

  // Haptics Helper
  vibrate: (pattern: number | number[] = 10) => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  },

  // Privacy Preference
  getPrivacyMode: (): boolean => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(PRIVACY_KEY) === 'true';
  },

  setPrivacyMode: (enabled: boolean): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(PRIVACY_KEY, String(enabled));
  },

  // Theme Preference
  getTheme: (): string => {
    if (typeof window === 'undefined') return '96 165 250'; // Default Sapphire
    return localStorage.getItem(THEME_KEY) || '96 165 250';
  },

  setTheme: (rgbTriplet: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(THEME_KEY, rgbTriplet);
  },

  // Returns current month string YYYY-MM
  getCurrentMonthKey: () => new Date().toISOString().slice(0, 7),

  getIncomeForMonth: (monthKey: string): number => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return (data.incomes || {})[monthKey] || 0;
  },

  setIncomeForMonth: (monthKey: string, amount: number): void => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (!data.incomes) data.incomes = {};
    
    data.incomes[monthKey] = amount;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  // Core Logic: Calculates budget for a SPECIFIC point in time
  getDashboardData: (monthKey: string) => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    
    const incomeAmount = (data.incomes || {})[monthKey] || 0;
    const allTransactions: Transaction[] = data.transactions || [];
    const rawCategories: Category[] = data.categories || DEFAULT_CATEGORIES;

    // 1. Filter Transactions for this Month
    const transactions = allTransactions.filter(t => t.date.startsWith(monthKey));

    // 2. Calculate Fixed Total (based on current category defaults)
    const activeCategories = rawCategories.filter(c => c.isActive !== false);
    
    const fixedTotal = activeCategories
      .filter(c => c.type === CategoryType.FIXED)
      .reduce((sum, c) => sum + c.defaultAmount, 0);

    // 3. Dynamically Calculate Personal Spend Limit for THIS month
    const variableLimit = Math.max(0, incomeAmount - fixedTotal);

    // 4. Map Categories with specific Month data
    const categories = activeCategories.map((cat, index) => {
      const spent = transactions
        .filter(t => t.categoryId === cat.id)
        .reduce((sum, t) => sum + t.amount, 0);
      
      // Determine limit for this specific month context
      let effectiveLimit = cat.monthlyLimit;
      
      // If it's the catch-all variable bucket, calculate it dynamically
      if (cat.id === 'cat_pers') {
        effectiveLimit = variableLimit;
      }
      
      return {
        ...cat,
        // Assign color if missing (legacy data)
        color: cat.color || FALLBACK_COLORS[index % FALLBACK_COLORS.length],
        monthlyLimit: effectiveLimit, // Override for UI display
        spent,
        remaining: effectiveLimit - spent,
        usageRatio: effectiveLimit > 0 ? (spent / effectiveLimit) * 100 : 0,
        status: calculateStatus(cat.type, spent, effectiveLimit)
      };
    });

    categories.sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));

    const totalSpent = categories.reduce((sum, c) => sum + (c.spent || 0), 0);

    // 5. TREND CALCULATION (Previous Month vs Current Month)
    const [y, m] = monthKey.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1); // Date month is 0-indexed
    const prevMonthKey = prevDate.toISOString().slice(0, 7);
    
    const prevTransactions = allTransactions.filter(t => t.date.startsWith(prevMonthKey));
    const prevTotalSpent = prevTransactions.reduce((sum, t) => sum + t.amount, 0);

    let trendDiff = 0;
    let trendDir: 'up' | 'down' | 'flat' = 'flat';

    if (prevTotalSpent > 0) {
      trendDiff = ((totalSpent - prevTotalSpent) / prevTotalSpent) * 100;
    } else if (totalSpent > 0) {
      trendDiff = 100; // Infinite growth from 0
    }

    if (trendDiff > 1) trendDir = 'up'; // Spending increased
    else if (trendDiff < -1) trendDir = 'down'; // Spending decreased

    
    return {
      monthKey,
      incomeAmount,
      categories,
      totalSpent,
      totalRemaining: incomeAmount - totalSpent, 
      transactions: transactions.sort((a: Transaction, b: Transaction) => b.date < a.date ? 1 : -1), // Sort by date desc
      trend: {
        diff: Math.abs(Math.round(trendDiff)),
        direction: trendDir
      }
    };
  },

  getCategories: (): Category[] => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const cats: Category[] = data.categories || DEFAULT_CATEGORIES;
    return cats.filter(c => c.isActive !== false).sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
  },

  // Checks if a fixed category has at least one transaction in the given month with the full amount
  isCategoryPaid: (categoryId: string, monthKey: string): boolean => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const transactions: Transaction[] = data.transactions || [];
    const cat = (data.categories || DEFAULT_CATEGORIES).find((c: Category) => c.id === categoryId);
    
    if (!cat) return false;

    // Calculate total spent in this category for the month
    const spent = transactions
      .filter(t => t.categoryId === categoryId && t.date.startsWith(monthKey))
      .reduce((sum, t) => sum + t.amount, 0);

    // Consider it "Paid" if spent is at least 95% of the default amount (tolerance for slight variance)
    // or if there is ANY transaction and the default amount is 0
    if (cat.defaultAmount === 0) return spent > 0;
    return spent >= (cat.defaultAmount * 0.95);
  },

  createCategory: (cat: Partial<Category>): Category => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const newCat: Category = {
      id: `cat_${Date.now()}`,
      name: cat.name || 'New Category',
      type: cat.type || CategoryType.VARIABLE,
      defaultAmount: cat.defaultAmount || 0,
      monthlyLimit: cat.monthlyLimit || 0,
      icon: cat.icon || '🏷️',
      isActive: true,
      sortOrder: (data.categories?.length || 0) + 1,
      color: FALLBACK_COLORS[Math.floor(Math.random() * FALLBACK_COLORS.length)]
    };
    
    data.categories = [...(data.categories || []), newCat];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return newCat;
  },

  updateCategory: (id: string, updates: Partial<Category>): void => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const categories: Category[] = data.categories || [];
    
    const idx = categories.findIndex(c => c.id === id);
    if (idx === -1) return;

    categories[idx] = { ...categories[idx], ...updates };
    data.categories = categories;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  deleteCategory: (id: string): void => {
    db.updateCategory(id, { isActive: false });
  },

  getTransactions: (): Transaction[] => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return (data.transactions || []).sort((a: Transaction, b: Transaction) => b.createdAt - a.createdAt);
  },

  // NEW: Fetch transactions specific to a category and month
  getTransactionsForCategory: (categoryId: string, monthKey: string): Transaction[] => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return (data.transactions || [])
      .filter((t: Transaction) => t.categoryId === categoryId && t.date.startsWith(monthKey))
      .sort((a: Transaction, b: Transaction) => b.createdAt - a.createdAt); // Newest first
  },

  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const newTx: Transaction = {
      ...tx,
      id: `tx_${Date.now()}`,
      createdAt: Date.now(),
    };
    data.transactions = [newTx, ...(data.transactions || [])];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return newTx;
  },

  deleteTransaction: (id: string): void => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    data.transactions = (data.transactions || []).filter((t: Transaction) => t.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  // --- SAVINGS GOALS ---

  getGoals: (): SavingsGoal[] => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return (data.goals || []).sort((a: SavingsGoal, b: SavingsGoal) => b.createdAt - a.createdAt);
  },

  createGoal: (goal: Partial<SavingsGoal>): SavingsGoal => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const newGoal: SavingsGoal = {
      id: `goal_${Date.now()}`,
      name: goal.name || 'New Goal',
      targetAmount: goal.targetAmount || 0,
      currentAmount: goal.currentAmount || 0,
      icon: goal.icon || '🎯',
      color: goal.color || FALLBACK_COLORS[Math.floor(Math.random() * FALLBACK_COLORS.length)],
      createdAt: Date.now(),
    };
    data.goals = [newGoal, ...(data.goals || [])];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return newGoal;
  },

  updateGoal: (id: string, amount: number): void => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const goals: SavingsGoal[] = data.goals || [];
    const idx = goals.findIndex(g => g.id === id);
    if (idx === -1) return;

    goals[idx].currentAmount = amount;
    data.goals = goals;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  deleteGoal: (id: string): void => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    data.goals = (data.goals || []).filter((g: SavingsGoal) => g.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  // --- THE SWEEP (Savings Transfer) ---
  
  sweepToGoal: (amount: number, goalId: string, monthKey: string): void => {
    // 1. Find or Create 'Savings' Category to log the expense
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    let savingsCat = (data.categories || DEFAULT_CATEGORIES).find((c: Category) => 
      c.name.toLowerCase().includes('saving') && c.isActive !== false
    );

    if (!savingsCat) {
      // Create one on the fly if user deleted it
      savingsCat = db.createCategory({ 
        name: 'Savings Sweep', 
        type: CategoryType.FIXED, 
        defaultAmount: 0,
        monthlyLimit: 0,
        icon: '🧹' 
      });
    }

    const goal = (data.goals || []).find((g: SavingsGoal) => g.id === goalId);
    if (!goal || !savingsCat) return;

    // 2. Create Expense Transaction
    db.addTransaction({
      amount: amount,
      categoryId: savingsCat.id,
      categoryName: savingsCat.name,
      note: `Swept to ${goal.name} 🧹`,
      date: `${monthKey}-${new Date().getDate()}`
    });

    // 3. Update Goal Balance
    db.updateGoal(goalId, goal.currentAmount + amount);
  },

  // --- THE ORACLE (Insights Engine) ---
  
  generateInsights: (monthKey: string): Insight[] => {
    const insights: Insight[] = [];
    const data = db.getDashboardData(monthKey);
    const goals = db.getGoals();

    // 1. Income Check
    if (data.incomeAmount === 0) {
      insights.push({
        id: 'alert-no-income',
        type: 'alert',
        title: 'Income Missing',
        message: 'Set your income to activate the budget.',
        date: Date.now()
      });
    }

    // 2. Over Budget Alerts
    data.categories.forEach(cat => {
      if ((cat.usageRatio || 0) > 100 && cat.monthlyLimit > 0) {
        insights.push({
          id: `alert-over-${cat.id}`,
          type: 'alert',
          title: `${cat.name} Over Budget`,
          message: `You've exceeded the limit by AED ${(cat.spent || 0) - cat.monthlyLimit}.`,
          date: Date.now()
        });
      } else if ((cat.usageRatio || 0) > 85 && cat.monthlyLimit > 0) {
         insights.push({
          id: `warn-high-${cat.id}`,
          type: 'info', // Using info tone for warning to be less aggressive
          title: `${cat.name} High Usage`,
          message: `You've used ${Math.round(cat.usageRatio || 0)}% of this budget.`,
          date: Date.now()
        });
      }
    });

    // 3. Goal Celebrations
    goals.forEach(goal => {
      const ratio = goal.currentAmount / goal.targetAmount;
      if (ratio >= 0.5 && ratio < 1) {
         insights.push({
          id: `goal-half-${goal.id}`,
          type: 'success',
          title: `${goal.name} Milestone`,
          message: `You're halfway there! AED ${goal.currentAmount.toLocaleString()} saved.`,
          date: Date.now()
        });
      } else if (ratio >= 1) {
         insights.push({
          id: `goal-done-${goal.id}`,
          type: 'success',
          title: `Goal Reached! 🏆`,
          message: `You've hit your target for ${goal.name}.`,
          date: Date.now()
        });
      }
    });

    // 4. Bill Watch (Unpaid Fixed Categories)
    if (data.incomeAmount > 0) {
      const unpaidBills = data.categories.filter(c => 
        c.type === CategoryType.FIXED && 
        c.defaultAmount > 0 && 
        !db.isCategoryPaid(c.id, monthKey)
      );
      
      if (unpaidBills.length > 0) {
        insights.push({
          id: 'info-bills',
          type: 'info',
          title: 'Unpaid Bills',
          message: `You have ${unpaidBills.length} fixed bills pending payment.`,
          date: Date.now()
        });
      }
    }

    // 5. Trend Watch
    if (data.trend && data.trend.direction === 'down' && data.trend.diff > 5) {
       insights.push({
          id: 'trend-good',
          type: 'success',
          title: 'Spending Down',
          message: `You've spent ${data.trend.diff}% less than last month. Keep it up!`,
          date: Date.now()
       });
    }

    return insights;
  },

  // --- DATA MANAGEMENT (Backup/Restore) ---
  
  exportData: (): string => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data || '{}';
  },

  // NEW: Export to CSV for Spreadsheets
  exportToCSV: (): string => {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const txs: Transaction[] = data.transactions || [];
    
    // Header
    let csv = 'Date,Category,Amount,Note\n';
    
    // Rows
    txs.forEach(t => {
      const noteClean = (t.note || '').replace(/,/g, ' '); // Simple CSV escape
      csv += `${t.date},${t.categoryName},${t.amount},${noteClean}\n`;
    });

    return csv;
  },

  importData: (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (typeof data !== 'object' || !data) return false;
      // Simple validation
      if (!data.categories && !data.transactions) return false;
      
      localStorage.setItem(STORAGE_KEY, jsonString);
      return true;
    } catch (e) {
      console.error('Import failed', e);
      return false;
    }
  },

  resetData: (): void => {
    localStorage.removeItem(STORAGE_KEY);
    db.init();
  }
};

if (typeof window !== 'undefined') {
    db.init();
}