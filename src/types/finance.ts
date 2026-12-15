export type TransactionType = 'income' | 'expense';
export type CurrencyMode = 'both' | 'usd' | 'inr';

export interface CurrencyConfig {
  mode: CurrencyMode;
  usdToInrRate: number;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  isCustom?: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  description: string;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface MonthlyBudget {
  month: string; // YYYY-MM
  overallLimit: number;
  categoryLimits: Record<string, number>;
}

export interface CategorySpendingItem {
  category: Category;
  spent: number;
  budget: number;
  remaining: number;
  percentOfSpending: number;
  percentOfBudget: number | null;
  transactionCount: number;
  previousMonthSpent: number;
  momDeltaPercent: number | null;
  status: 'safe' | 'warning' | 'over' | 'unbudgeted';
}

export interface MonthlySummary {
  month: string;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  savingsRate: number; // percentage (0-100 or negative)
  overallBudget: number;
  budgetUsedPercent: number | null;
  budgetRemaining: number | null;
  transactionCount: number;
  expenseCount: number;
  incomeCount: number;
  averageExpense: number;
}

export interface MonthlyTrendPoint {
  month: string; // YYYY-MM
  label: string; // e.g., "Jul", "Aug"
  income: number;
  expenses: number;
  net: number;
}

export interface DailySpendPoint {
  day: number;
  date: string;
  dailySpend: number;
  cumulativeSpend: number;
}

export interface BudgetAlert {
  id: string;
  severity: 'danger' | 'warning' | 'info';
  title: string;
  message: string;
  categoryId?: string;
  percentUsed?: number;
}

export interface SpendingInsight {
  id: string;
  kind: 'top-category' | 'mom-change' | 'savings-rate' | 'pace' | 'largest-expense';
  title: string;
  detail: string;
  metric?: string;
  tone: 'positive' | 'neutral' | 'caution' | 'alert';
}

export interface FinanceState {
  transactions: Transaction[];
  categories: Category[];
  budgets: Record<string, MonthlyBudget>; // keyed by YYYY-MM
  currency: string;
  currencyMode: CurrencyMode;
  usdToInrRate: number;
}
