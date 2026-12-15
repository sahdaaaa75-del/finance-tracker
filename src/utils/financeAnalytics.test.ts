import { describe, expect, it } from 'vitest';
import { DEFAULT_CATEGORIES } from '../data/categories';
import { createSeedState } from '../data/seedData';
import type { MonthlyBudget, Transaction } from '../types/finance';
import {
  computeCategoryBreakdown,
  computeDailySpending,
  computeMonthlySummary,
  computeMonthlyTrends,
  exportTransactionsToCsv,
  generateBudgetAlerts,
  generateSpendingInsights,
} from './financeAnalytics';
import { formatCurrency, formatInrFromUsd, getCurrencyParts } from './formatters';

describe('financeAnalytics', () => {
  const sampleBudgets: Record<string, MonthlyBudget> = {
    '2026-11': {
      month: '2026-11',
      overallLimit: 2000,
      categoryLimits: {
        'cat-housing': 1200,
        'cat-dining': 200,
      },
    },
    '2026-12': {
      month: '2026-12',
      overallLimit: 2500,
      categoryLimits: {
        'cat-housing': 1200,
        'cat-dining': 200,
        'cat-groceries': 400,
      },
    },
  };

  const sampleTransactions: Transaction[] = [
    {
      id: 't1',
      type: 'income',
      amount: 4000,
      categoryId: 'cat-salary',
      description: 'Salary',
      date: '2026-12-01',
      createdAt: '2026-12-01T10:00:00Z',
    },
    {
      id: 't2',
      type: 'expense',
      amount: 1200,
      categoryId: 'cat-housing',
      description: 'Rent',
      date: '2026-12-01',
      createdAt: '2026-12-01T11:00:00Z',
    },
    {
      id: 't3',
      type: 'expense',
      amount: 250,
      categoryId: 'cat-dining',
      description: 'Holiday Dinner',
      date: '2026-12-10',
      createdAt: '2026-12-10T18:00:00Z',
    },
    {
      id: 't4',
      type: 'expense',
      amount: 340,
      categoryId: 'cat-groceries',
      description: 'Supermarket',
      date: '2026-12-12',
      createdAt: '2026-12-12T15:00:00Z',
    },
    {
      id: 't5',
      type: 'expense',
      amount: 100,
      categoryId: 'cat-dining',
      description: 'Nov Dinner',
      date: '2026-11-15',
      createdAt: '2026-11-15T19:00:00Z',
    },
  ];

  it('computes monthly summary totals, net balance, savings rate, and budget status', () => {
    const summary = computeMonthlySummary(sampleTransactions, sampleBudgets, '2026-12');
    expect(summary.totalIncome).toBe(4000);
    expect(summary.totalExpenses).toBe(1790);
    expect(summary.netBalance).toBe(2210);
    expect(summary.savingsRate).toBeCloseTo(55.25, 2);
    expect(summary.overallBudget).toBe(2500);
    expect(summary.budgetRemaining).toBe(710);
    expect(summary.budgetUsedPercent).toBeCloseTo(71.6, 1);
  });

  it('ranks high-spending categories and computes budget/MoM status', () => {
    const breakdown = computeCategoryBreakdown(
      sampleTransactions,
      DEFAULT_CATEGORIES,
      sampleBudgets,
      '2026-12'
    );

    expect(breakdown[0].category.id).toBe('cat-housing');
    expect(breakdown[0].spent).toBe(1200);
    expect(breakdown[0].status).toBe('warning'); // 1200/1200 = 100%

    const groceries = breakdown.find((b) => b.category.id === 'cat-groceries')!;
    expect(groceries.spent).toBe(340);
    expect(groceries.status).toBe('warning'); // 340/400 = 85%

    const dining = breakdown.find((b) => b.category.id === 'cat-dining')!;
    expect(dining.spent).toBe(250);
    expect(dining.status).toBe('over'); // 250/200 = 125%
    expect(dining.momDeltaPercent).toBeCloseTo(150, 1);
  });

  it('generates danger and warning budget alerts accurately', () => {
    const summary = computeMonthlySummary(sampleTransactions, sampleBudgets, '2026-12');
    const breakdown = computeCategoryBreakdown(
      sampleTransactions,
      DEFAULT_CATEGORIES,
      sampleBudgets,
      '2026-12'
    );
    const alerts = generateBudgetAlerts(summary, breakdown, 'USD', new Date(2026, 11, 15));

    expect(alerts.some((a) => a.id === 'cat-over-cat-dining' && a.severity === 'danger')).toBe(
      true
    );
    expect(alerts.some((a) => a.id === 'cat-warn-cat-groceries' && a.severity === 'warning')).toBe(
      true
    );
    expect(alerts.some((a) => a.id === 'pace-warning' && a.severity === 'info')).toBe(true);
  });

  it('generates spending insights and 6-month trends', () => {
    const summary = computeMonthlySummary(sampleTransactions, sampleBudgets, '2026-12');
    const prevSummary = computeMonthlySummary(sampleTransactions, sampleBudgets, '2026-11');
    const breakdown = computeCategoryBreakdown(
      sampleTransactions,
      DEFAULT_CATEGORIES,
      sampleBudgets,
      '2026-12'
    );

    const insights = generateSpendingInsights(
      summary,
      breakdown,
      sampleTransactions,
      prevSummary,
      'USD'
    );
    expect(insights.some((i) => i.kind === 'top-category')).toBe(true);
    expect(insights.some((i) => i.kind === 'savings-rate' && i.tone === 'positive')).toBe(true);
    expect(insights.some((i) => i.kind === 'largest-expense')).toBe(true);

    const trends = computeMonthlyTrends(sampleTransactions, '2026-12', 6);
    expect(trends).toHaveLength(6);
    expect(trends[5].month).toBe('2026-12');
    expect(trends[5].income).toBe(4000);
    expect(trends[5].expenses).toBe(1790);
  });

  it('computes daily spending distribution and CSV export', () => {
    const daily = computeDailySpending(sampleTransactions, '2026-12');
    expect(daily).toHaveLength(31);
    expect(daily[0].dailySpend).toBe(1200);
    expect(daily[9].dailySpend).toBe(250);
    expect(daily[11].cumulativeSpend).toBe(1790);

    const csv = exportTransactionsToCsv(sampleTransactions, DEFAULT_CATEGORIES, 85);
    expect(csv).toContain('Date,Type,Category,Description,Amount (USD),Amount (INR),Notes');
    expect(csv).toContain('"Holiday Dinner"');
    expect(csv).toContain('250.00,21250.00');

    const seed = createSeedState(new Date(2026, 11, 15));
    expect(seed.transactions.length).toBeGreaterThan(40);
    expect(Object.keys(seed.budgets)).toHaveLength(6);
    expect(seed.currencyMode).toBe('both');
    expect(seed.usdToInrRate).toBe(85);
  });

  it('formats amounts in USD, INR, and dual currency mode', () => {
    expect(formatInrFromUsd(0, 85)).toBe('₹0');
    expect(formatInrFromUsd(1000, 85)).toBe('₹85,000');
    expect(formatInrFromUsd(1650, 85, true)).toBe('₹1.4L');
    expect(getCurrencyParts(1000, { mode: 'both', usdToInrRate: 85 })).toEqual({
      primary: '$1,000.00',
      secondary: '₹85,000',
    });
    expect(getCurrencyParts(1000, { mode: 'inr', usdToInrRate: 85 })).toEqual({
      primary: '₹85,000',
      secondary: null,
    });
    expect(formatCurrency(100, { mode: 'both', usdToInrRate: 85 })).toBe('$100.00 (₹8,500)');
  });
});
