import type { FinanceState, MonthlyBudget, Transaction } from '../types/finance';
import { DEFAULT_CATEGORIES } from './categories';

function formatMonth(year: number, monthIndex1: number): string {
  return `${year}-${String(monthIndex1).padStart(2, '0')}`;
}

function getRelativeMonthKey(baseDate: Date, offsetMonths: number): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + offsetMonths, 1);
  return formatMonth(d.getFullYear(), d.getMonth() + 1);
}

export function createSeedState(referenceDate: Date = new Date()): FinanceState {
  const m0 = getRelativeMonthKey(referenceDate, 0); // Current month (e.g. 2026-12)
  const m1 = getRelativeMonthKey(referenceDate, -1);
  const m2 = getRelativeMonthKey(referenceDate, -2);
  const m3 = getRelativeMonthKey(referenceDate, -3);
  const m4 = getRelativeMonthKey(referenceDate, -4);
  const m5 = getRelativeMonthKey(referenceDate, -5);

  const defaultCategoryLimits: Record<string, number> = {
    'cat-housing': 1650,
    'cat-groceries': 520,
    'cat-dining': 260,
    'cat-transport': 200,
    'cat-utilities': 210,
    'cat-shopping': 250,
    'cat-entertainment': 150,
    'cat-health': 140,
    'cat-subscriptions': 90,
    'cat-other-expense': 130,
  };

  const budgets: Record<string, MonthlyBudget> = {
    [m0]: { month: m0, overallLimit: 3600, categoryLimits: { ...defaultCategoryLimits } },
    [m1]: { month: m1, overallLimit: 3600, categoryLimits: { ...defaultCategoryLimits } },
    [m2]: { month: m2, overallLimit: 3500, categoryLimits: { ...defaultCategoryLimits } },
    [m3]: { month: m3, overallLimit: 3500, categoryLimits: { ...defaultCategoryLimits } },
    [m4]: { month: m4, overallLimit: 3400, categoryLimits: { ...defaultCategoryLimits } },
    [m5]: { month: m5, overallLimit: 3400, categoryLimits: { ...defaultCategoryLimits } },
  };

  let seq = 1;
  const tx = (
    month: string,
    day: number,
    type: 'income' | 'expense',
    amount: number,
    categoryId: string,
    description: string,
    notes?: string
  ): Transaction => {
    const id = `seed-tx-${seq++}`;
    const date = `${month}-${String(day).padStart(2, '0')}`;
    return {
      id,
      type,
      amount,
      categoryId,
      description,
      date,
      notes,
      createdAt: `${date}T10:00:00.000Z`,
    };
  };

  const transactions: Transaction[] = [
    // Current month (m0) — up to mid-month with realistic holiday / dining / shopping spikes
    tx(m0, 1, 'income', 4650, 'cat-salary', 'Monthly Payroll Deposit', 'Direct deposit'),
    tx(m0, 1, 'expense', 1650, 'cat-housing', 'Oakridge Apartments Rent'),
    tx(m0, 2, 'expense', 142.8, 'cat-utilities', 'City Electric & Fiber Internet'),
    tx(m0, 3, 'expense', 128.45, 'cat-groceries', 'Trader Joe’s Weekly Haul'),
    tx(m0, 4, 'expense', 54.0, 'cat-subscriptions', 'Cloud Storage & Streaming Bundle'),
    tx(m0, 5, 'expense', 68.5, 'cat-dining', 'Sushi Bistro with Friends'),
    tx(m0, 6, 'expense', 52.3, 'cat-transport', 'Fuel & Highway Toll Pass'),
    tx(m0, 7, 'income', 680, 'cat-freelance', 'UI Audit Consulting Sprint'),
    tx(m0, 8, 'expense', 164.2, 'cat-groceries', 'Whole Foods Market'),
    tx(m0, 9, 'expense', 198.0, 'cat-shopping', 'Winter Coat & Holiday Gifts'),
    tx(m0, 10, 'expense', 89.0, 'cat-health', 'Gym Membership & Pharmacy'),
    tx(m0, 11, 'expense', 94.75, 'cat-dining', 'Team Lunch & Specialty Coffee'),
    tx(m0, 12, 'expense', 112.5, 'cat-shopping', 'Running Shoes Sale'),
    tx(m0, 13, 'expense', 146.9, 'cat-groceries', 'Fresh Market Produce & Pantry'),
    tx(m0, 14, 'expense', 118.4, 'cat-dining', 'Weekend Brunch & Takeout'),
    tx(m0, 14, 'expense', 64.0, 'cat-entertainment', 'IMAX Movie & Concert Tickets'),
    tx(m0, 15, 'income', 145, 'cat-investments', 'Quarterly ETF Dividend'),
    tx(m0, 15, 'expense', 58.6, 'cat-transport', 'Metro Pass & Rideshare'),

    // m1 (1 month ago)
    tx(m1, 1, 'income', 4650, 'cat-salary', 'Monthly Payroll Deposit'),
    tx(m1, 1, 'expense', 1650, 'cat-housing', 'Oakridge Apartments Rent'),
    tx(m1, 3, 'expense', 178.2, 'cat-utilities', 'Electric, Water & Fiber'),
    tx(m1, 4, 'expense', 145.6, 'cat-groceries', 'Weekly Groceries'),
    tx(m1, 6, 'expense', 84.0, 'cat-subscriptions', 'Software & Streaming Plans'),
    tx(m1, 8, 'expense', 72.4, 'cat-dining', 'Thai Kitchen & Coffee'),
    tx(m1, 10, 'income', 420, 'cat-freelance', 'Design System Tweaks'),
    tx(m1, 12, 'expense', 132.1, 'cat-groceries', 'Whole Foods Market'),
    tx(m1, 15, 'expense', 145.0, 'cat-transport', 'Fuel & Tire Rotation'),
    tx(m1, 17, 'expense', 162.0, 'cat-shopping', 'Home Office Desk Lamp'),
    tx(m1, 19, 'expense', 110.0, 'cat-health', 'Dental Checkup & Gym'),
    tx(m1, 21, 'expense', 138.9, 'cat-groceries', 'Trader Joe’s'),
    tx(m1, 23, 'expense', 95.3, 'cat-dining', 'Anniversary Dinner'),
    tx(m1, 25, 'expense', 88.0, 'cat-entertainment', 'Board Game Night & Cinema'),
    tx(m1, 28, 'expense', 62.5, 'cat-other-expense', 'Dry Cleaning & Postage'),

    // m2 (2 months ago)
    tx(m2, 1, 'income', 4650, 'cat-salary', 'Monthly Payroll Deposit'),
    tx(m2, 1, 'expense', 1650, 'cat-housing', 'Oakridge Apartments Rent'),
    tx(m2, 3, 'expense', 168.4, 'cat-utilities', 'Utilities & Fiber'),
    tx(m2, 5, 'expense', 215.0, 'cat-groceries', 'Bulk Pantry & Groceries'),
    tx(m2, 7, 'expense', 78.0, 'cat-subscriptions', 'Monthly Subscriptions'),
    tx(m2, 10, 'expense', 112.0, 'cat-dining', 'Dinners & Coffee Shops'),
    tx(m2, 14, 'expense', 124.5, 'cat-transport', 'Gas & Parking'),
    tx(m2, 16, 'income', 210, 'cat-refunds', 'Travel Expense Reimbursement'),
    tx(m2, 18, 'expense', 194.0, 'cat-groceries', 'Weekly Groceries'),
    tx(m2, 20, 'expense', 185.0, 'cat-shopping', 'Autumn Wardrobe'),
    tx(m2, 22, 'expense', 92.0, 'cat-health', 'Gym & Supplements'),
    tx(m2, 24, 'expense', 119.0, 'cat-entertainment', 'Theater Tickets'),

    // m3 (3 months ago)
    tx(m3, 1, 'income', 4500, 'cat-salary', 'Monthly Payroll Deposit'),
    tx(m3, 1, 'expense', 1650, 'cat-housing', 'Oakridge Apartments Rent'),
    tx(m3, 4, 'expense', 188.0, 'cat-utilities', 'Summer A/C & Fiber'),
    tx(m3, 6, 'expense', 238.0, 'cat-groceries', 'Market Groceries'),
    tx(m3, 9, 'expense', 154.0, 'cat-dining', 'Cafes & Restaurants'),
    tx(m3, 12, 'income', 550, 'cat-freelance', 'Landing Page Prototype'),
    tx(m3, 15, 'expense', 140.0, 'cat-transport', 'Transit & Fuel'),
    tx(m3, 19, 'expense', 210.0, 'cat-groceries', 'Weekly Groceries'),
    tx(m3, 21, 'expense', 135.0, 'cat-shopping', 'Kitchen Appliances'),
    tx(m3, 25, 'expense', 78.0, 'cat-subscriptions', 'Monthly Subscriptions'),
    tx(m3, 27, 'expense', 95.0, 'cat-health', 'Gym & Physio'),

    // m4 (4 months ago)
    tx(m4, 1, 'income', 4500, 'cat-salary', 'Monthly Payroll Deposit'),
    tx(m4, 1, 'expense', 1650, 'cat-housing', 'Oakridge Apartments Rent'),
    tx(m4, 3, 'expense', 195.0, 'cat-utilities', 'Utilities & Internet'),
    tx(m4, 7, 'expense', 420.0, 'cat-groceries', 'Monthly Groceries'),
    tx(m4, 11, 'expense', 198.0, 'cat-dining', 'Dining Out'),
    tx(m4, 15, 'expense', 168.0, 'cat-transport', 'Weekend Road Trip Fuel'),
    tx(m4, 18, 'income', 140, 'cat-investments', 'Dividend Payout'),
    tx(m4, 21, 'expense', 225.0, 'cat-entertainment', 'Music Festival Pass'),
    tx(m4, 24, 'expense', 84.0, 'cat-subscriptions', 'Subscriptions'),
    tx(m4, 27, 'expense', 88.0, 'cat-health', 'Gym Membership'),

    // m5 (5 months ago)
    tx(m5, 1, 'income', 4500, 'cat-salary', 'Monthly Payroll Deposit'),
    tx(m5, 1, 'expense', 1650, 'cat-housing', 'Oakridge Apartments Rent'),
    tx(m5, 4, 'expense', 176.0, 'cat-utilities', 'Electric & Fiber'),
    tx(m5, 8, 'expense', 395.0, 'cat-groceries', 'Groceries'),
    tx(m5, 12, 'expense', 162.0, 'cat-dining', 'Restaurants & Coffee'),
    tx(m5, 16, 'expense', 132.0, 'cat-transport', 'Fuel & Transit'),
    tx(m5, 19, 'expense', 190.0, 'cat-shopping', 'Electronics Accessories'),
    tx(m5, 22, 'expense', 78.0, 'cat-subscriptions', 'Subscriptions'),
    tx(m5, 26, 'expense', 96.0, 'cat-health', 'Gym & Wellness'),
  ];

  return {
    transactions,
    categories: DEFAULT_CATEGORIES,
    budgets,
    currency: 'USD',
    currencyMode: 'both',
    usdToInrRate: 85,
  };
}
