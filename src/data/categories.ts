import type { Category } from '../types/finance';

export const DEFAULT_CATEGORIES: Category[] = [
  // Expense categories
  {
    id: 'cat-housing',
    name: 'Housing & Rent',
    type: 'expense',
    color: '#4f46e5', // indigo-600
    icon: 'home',
  },
  {
    id: 'cat-groceries',
    name: 'Groceries',
    type: 'expense',
    color: '#059669', // emerald-600
    icon: 'shopping-cart',
  },
  {
    id: 'cat-dining',
    name: 'Dining & Coffee',
    type: 'expense',
    color: '#f97316', // orange-500
    icon: 'utensils',
  },
  {
    id: 'cat-transport',
    name: 'Transportation',
    type: 'expense',
    color: '#0284c7', // sky-600
    icon: 'car',
  },
  {
    id: 'cat-utilities',
    name: 'Utilities & Internet',
    type: 'expense',
    color: '#7c3aed', // violet-600
    icon: 'zap',
  },
  {
    id: 'cat-shopping',
    name: 'Shopping',
    type: 'expense',
    color: '#ec4899', // pink-500
    icon: 'shopping-bag',
  },
  {
    id: 'cat-entertainment',
    name: 'Entertainment',
    type: 'expense',
    color: '#eab308', // yellow-500
    icon: 'film',
  },
  {
    id: 'cat-health',
    name: 'Health & Fitness',
    type: 'expense',
    color: '#14b8a6', // teal-500
    icon: 'heart-pulse',
  },
  {
    id: 'cat-subscriptions',
    name: 'Subscriptions',
    type: 'expense',
    color: '#6366f1', // indigo-500
    icon: 'repeat',
  },
  {
    id: 'cat-other-expense',
    name: 'Other Expenses',
    type: 'expense',
    color: '#64748b', // slate-500
    icon: 'receipt',
  },

  // Income categories
  {
    id: 'cat-salary',
    name: 'Salary',
    type: 'income',
    color: '#10b981', // emerald-500
    icon: 'briefcase',
  },
  {
    id: 'cat-freelance',
    name: 'Freelance & Side Work',
    type: 'income',
    color: '#0ea5e9', // sky-500
    icon: 'laptop',
  },
  {
    id: 'cat-investments',
    name: 'Investments & Dividends',
    type: 'income',
    color: '#8b5cf6', // violet-500
    icon: 'trending-up',
  },
  {
    id: 'cat-refunds',
    name: 'Gifts & Reimbursements',
    type: 'income',
    color: '#f59e0b', // amber-500
    icon: 'gift',
  },
  {
    id: 'cat-other-income',
    name: 'Other Income',
    type: 'income',
    color: '#64748b', // slate-500
    icon: 'wallet',
  },
];

export const CATEGORY_COLOR_SWATCHES = [
  '#4f46e5',
  '#059669',
  '#f97316',
  '#0284c7',
  '#7c3aed',
  '#ec4899',
  '#eab308',
  '#14b8a6',
  '#ef4444',
  '#64748b',
];
