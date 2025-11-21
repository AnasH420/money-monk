
export enum CategoryType {
  FIXED = 'FIXED',
  VARIABLE = 'VARIABLE',
}

export type Tone = 'neutral' | 'positive' | 'warning' | 'danger';

export interface BudgetStatus {
  label: string;
  tone: Tone;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  defaultAmount: number; // 0 for variable categories usually
  monthlyLimit: number;  // The actual budget cap for the month
  icon?: string;         // Emoji or string identifier
  isActive: boolean;     // Soft delete
  sortOrder?: number;    // For custom ordering
  color?: string;        // Hex code for UI visualization
  
  // Computed values for UI
  spent?: number;
  remaining?: number;
  status?: BudgetStatus;
  usageRatio?: number;
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  categoryName?: string;
  note?: string;
  date: string; // ISO string YYYY-MM-DD
  createdAt: number;
}

export interface Income {
  amount: number; // Legacy field for types, usually we look up by month now
  updatedAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  icon: string;
  color: string;
  createdAt: number;
}

export interface Insight {
  id: string;
  type: 'alert' | 'success' | 'info' | 'trend';
  title: string;
  message: string;
  date: number;
}

export interface AppState {
  // Map of "YYYY-MM" -> Amount
  incomes: Record<string, number>;
  categories: Category[];
  transactions: Transaction[];
  goals: SavingsGoal[];
}
