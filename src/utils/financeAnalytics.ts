import type {
  BudgetAlert,
  Category,
  CategorySpendingItem,
  CurrencyConfig,
  DailySpendPoint,
  MonthlyBudget,
  MonthlySummary,
  MonthlyTrendPoint,
  SpendingInsight,
  Transaction,
} from '../types/finance';
import {
  DEFAULT_CURRENCY_CONFIG,
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey,
  shiftMonthKey,
} from './formatters';

export function getMonthTransactions(transactions: Transaction[], month: string): Transaction[] {
  return transactions.filter((t) => t.date.startsWith(month));
}

export function getEffectiveBudget(
  budgets: Record<string, MonthlyBudget>,
  month: string
): MonthlyBudget {
  if (budgets[month]) {
    return budgets[month];
  }
  // Fall back to the most recent earlier budget if available, so new months inherit defaults gracefully
  const sortedKeys = Object.keys(budgets).sort();
  const earlier = sortedKeys.filter((k) => k <= month).pop();
  if (earlier) {
    return {
      month,
      overallLimit: budgets[earlier].overallLimit,
      categoryLimits: { ...budgets[earlier].categoryLimits },
    };
  }
  return {
    month,
    overallLimit: 0,
    categoryLimits: {},
  };
}

export function computeMonthlySummary(
  transactions: Transaction[],
  budgets: Record<string, MonthlyBudget>,
  month: string
): MonthlySummary {
  const monthTx = getMonthTransactions(transactions, month);
  let totalIncome = 0;
  let totalExpenses = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const t of monthTx) {
    if (t.type === 'income') {
      totalIncome += t.amount;
      incomeCount += 1;
    } else {
      totalExpenses += t.amount;
      expenseCount += 1;
    }
  }

  const netBalance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;
  const budget = getEffectiveBudget(budgets, month);
  const overallBudget = budget.overallLimit;
  const budgetUsedPercent = overallBudget > 0 ? (totalExpenses / overallBudget) * 100 : null;
  const budgetRemaining = overallBudget > 0 ? overallBudget - totalExpenses : null;

  return {
    month,
    totalIncome,
    totalExpenses,
    netBalance,
    savingsRate,
    overallBudget,
    budgetUsedPercent,
    budgetRemaining,
    transactionCount: monthTx.length,
    expenseCount,
    incomeCount,
    averageExpense: expenseCount > 0 ? totalExpenses / expenseCount : 0,
  };
}

export function computeCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  budgets: Record<string, MonthlyBudget>,
  month: string
): CategorySpendingItem[] {
  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const monthExpenses = getMonthTransactions(transactions, month).filter((t) => t.type === 'expense');
  const prevMonth = shiftMonthKey(month, -1);
  const prevMonthExpenses = getMonthTransactions(transactions, prevMonth).filter(
    (t) => t.type === 'expense'
  );

  const totalSpent = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
  const budget = getEffectiveBudget(budgets, month);

  const spentMap = new Map<string, { amount: number; count: number }>();
  for (const t of monthExpenses) {
    const cur = spentMap.get(t.categoryId) ?? { amount: 0, count: 0 };
    cur.amount += t.amount;
    cur.count += 1;
    spentMap.set(t.categoryId, cur);
  }

  const prevSpentMap = new Map<string, number>();
  for (const t of prevMonthExpenses) {
    prevSpentMap.set(t.categoryId, (prevSpentMap.get(t.categoryId) ?? 0) + t.amount);
  }

  const items: CategorySpendingItem[] = expenseCategories.map((category) => {
    const spentData = spentMap.get(category.id) ?? { amount: 0, count: 0 };
    const spent = spentData.amount;
    const catBudget = budget.categoryLimits[category.id] ?? 0;
    const remaining = catBudget > 0 ? catBudget - spent : 0;
    const percentOfSpending = totalSpent > 0 ? (spent / totalSpent) * 100 : 0;
    const percentOfBudget = catBudget > 0 ? (spent / catBudget) * 100 : null;
    const previousMonthSpent = prevSpentMap.get(category.id) ?? 0;
    const momDeltaPercent =
      previousMonthSpent > 0 ? ((spent - previousMonthSpent) / previousMonthSpent) * 100 : null;

    let status: CategorySpendingItem['status'] = 'unbudgeted';
    if (catBudget > 0) {
      if (spent > catBudget) {
        status = 'over';
      } else if (spent >= catBudget * 0.8) {
        status = 'warning';
      } else {
        status = 'safe';
      }
    }

    return {
      category,
      spent,
      budget: catBudget,
      remaining,
      percentOfSpending,
      percentOfBudget,
      transactionCount: spentData.count,
      previousMonthSpent,
      momDeltaPercent,
      status,
    };
  });

  // Sort by highest spent first, then by highest budget
  return items.sort((a, b) => b.spent - a.spent || b.budget - a.budget);
}

export function computeMonthlyTrends(
  transactions: Transaction[],
  endMonth: string,
  count = 6
): MonthlyTrendPoint[] {
  const points: MonthlyTrendPoint[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const m = shiftMonthKey(endMonth, -i);
    const monthTx = getMonthTransactions(transactions, m);
    let income = 0;
    let expenses = 0;
    for (const t of monthTx) {
      if (t.type === 'income') income += t.amount;
      else expenses += t.amount;
    }
    points.push({
      month: m,
      label: formatMonthLabel(m, 'monthOnly'),
      income,
      expenses,
      net: income - expenses,
    });
  }
  return points;
}

export function computeDailySpending(transactions: Transaction[], month: string): DailySpendPoint[] {
  const [yStr, mStr] = month.split('-');
  const year = Number(yStr);
  const monthIdx = Number(mStr) - 1;
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

  const dailyTotals = new Array<number>(daysInMonth + 1).fill(0);
  const monthExpenses = getMonthTransactions(transactions, month).filter((t) => t.type === 'expense');

  for (const t of monthExpenses) {
    const day = Number(t.date.split('-')[2]);
    if (day >= 1 && day <= daysInMonth) {
      dailyTotals[day] += t.amount;
    }
  }

  const points: DailySpendPoint[] = [];
  let cumulative = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    cumulative += dailyTotals[day];
    points.push({
      day,
      date: `${month}-${String(day).padStart(2, '0')}`,
      dailySpend: dailyTotals[day],
      cumulativeSpend: cumulative,
    });
  }
  return points;
}

export function generateBudgetAlerts(
  summary: MonthlySummary,
  breakdown: CategorySpendingItem[],
  currencyConfig: string | CurrencyConfig = DEFAULT_CURRENCY_CONFIG,
  referenceDate: Date = new Date()
): BudgetAlert[] {
  const alerts: BudgetAlert[] = [];

  if (summary.overallBudget > 0 && summary.budgetUsedPercent !== null) {
    if (summary.budgetUsedPercent > 100) {
      alerts.push({
        id: 'overall-over',
        severity: 'danger',
        title: 'Monthly Budget Exceeded',
        message: `Total expenses (${formatCurrency(summary.totalExpenses, currencyConfig)}) exceeded your ${formatCurrency(
          summary.overallBudget,
          currencyConfig
        )} budget by ${formatCurrency(summary.totalExpenses - summary.overallBudget, currencyConfig)}.`,
        percentUsed: summary.budgetUsedPercent,
      });
    } else if (summary.budgetUsedPercent >= 80) {
      alerts.push({
        id: 'overall-warning',
        severity: 'warning',
        title: 'Approaching Monthly Budget',
        message: `You have used ${summary.budgetUsedPercent.toFixed(0)}% of your overall monthly budget (${formatCurrency(
          summary.budgetRemaining ?? 0,
          currencyConfig
        )} remaining).`,
        percentUsed: summary.budgetUsedPercent,
      });
    }
  }

  // Category-level over & warning alerts
  for (const item of breakdown) {
    if (item.budget <= 0 || item.percentOfBudget === null) continue;
    if (item.status === 'over') {
      alerts.push({
        id: `cat-over-${item.category.id}`,
        severity: 'danger',
        title: `${item.category.name} Over Budget`,
        message: `Spent ${formatCurrency(item.spent, currencyConfig)} of ${formatCurrency(
          item.budget,
          currencyConfig
        )} (${item.percentOfBudget.toFixed(0)}%).`,
        categoryId: item.category.id,
        percentUsed: item.percentOfBudget,
      });
    } else if (item.status === 'warning') {
      alerts.push({
        id: `cat-warn-${item.category.id}`,
        severity: 'warning',
        title: `${item.category.name} Near Limit`,
        message: `${item.percentOfBudget.toFixed(0)}% used — ${formatCurrency(
          item.remaining,
          currencyConfig
        )} left in budget.`,
        categoryId: item.category.id,
        percentUsed: item.percentOfBudget,
      });
    }
  }

  // Spending pace alert for the active current month
  const currentMonth = getCurrentMonthKey(referenceDate);
  if (
    summary.month === currentMonth &&
    summary.overallBudget > 0 &&
    summary.budgetUsedPercent !== null &&
    summary.budgetUsedPercent > 50 &&
    summary.budgetUsedPercent <= 100
  ) {
    const daysInMonth = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() + 1,
      0
    ).getDate();
    const elapsedPercent = (referenceDate.getDate() / daysInMonth) * 100;
    if (summary.budgetUsedPercent - elapsedPercent >= 15) {
      alerts.push({
        id: 'pace-warning',
        severity: 'info',
        title: 'Spending Ahead of Pace',
        message: `You are ${elapsedPercent.toFixed(0)}% through the month, but have already used ${summary.budgetUsedPercent.toFixed(
          0
        )}% of your monthly budget.`,
        percentUsed: summary.budgetUsedPercent,
      });
    }
  }

  return alerts;
}

export function generateSpendingInsights(
  summary: MonthlySummary,
  breakdown: CategorySpendingItem[],
  transactions: Transaction[],
  previousSummary: MonthlySummary,
  currencyConfig: string | CurrencyConfig = DEFAULT_CURRENCY_CONFIG
): SpendingInsight[] {
  const insights: SpendingInsight[] = [];
  const activeCategories = breakdown.filter((c) => c.spent > 0);

  if (activeCategories.length > 0) {
    const top = activeCategories[0];
    insights.push({
      id: 'top-category',
      kind: 'top-category',
      title: `Top Spend: ${top.category.name}`,
      detail: `${top.category.name} accounts for ${top.percentOfSpending.toFixed(
        1
      )}% of your spending this month across ${top.transactionCount} transaction${
        top.transactionCount === 1 ? '' : 's'
      }.`,
      metric: formatCurrency(top.spent, currencyConfig),
      tone: top.status === 'over' ? 'alert' : 'neutral',
    });
  }

  if (previousSummary.totalExpenses > 0 && summary.totalExpenses > 0) {
    const diff = summary.totalExpenses - previousSummary.totalExpenses;
    const pct = (diff / previousSummary.totalExpenses) * 100;
    const isUp = diff > 0;
    insights.push({
      id: 'mom-change',
      kind: 'mom-change',
      title: isUp ? 'Higher Spending vs. Last Month' : 'Lower Spending vs. Last Month',
      detail: `${isUp ? 'Up' : 'Down'} ${formatCurrency(Math.abs(diff), currencyConfig)} (${Math.abs(
        pct
      ).toFixed(1)}%) compared to ${formatMonthLabel(previousSummary.month, 'short')}.`,
      metric: `${isUp ? '+' : '-'}${Math.abs(pct).toFixed(1)}%`,
      tone: isUp && pct > 10 ? 'caution' : !isUp ? 'positive' : 'neutral',
    });
  }

  if (summary.totalIncome > 0) {
    const tone: SpendingInsight['tone'] =
      summary.savingsRate >= 20 ? 'positive' : summary.savingsRate >= 0 ? 'neutral' : 'alert';
    insights.push({
      id: 'savings-rate',
      kind: 'savings-rate',
      title:
        summary.savingsRate >= 20
          ? 'Healthy Savings Rate'
          : summary.savingsRate >= 0
          ? 'Moderate Savings Margin'
          : 'Monthly Deficit',
      detail:
        summary.savingsRate >= 0
          ? `You are keeping ${summary.savingsRate.toFixed(1)}% of your monthly income (${formatCurrency(
              summary.netBalance,
              currencyConfig
            )}).`
          : `Expenses exceed income by ${formatCurrency(Math.abs(summary.netBalance), currencyConfig)}.`,
      metric: `${summary.savingsRate.toFixed(1)}%`,
      tone,
    });
  }

  const monthExpenses = getMonthTransactions(transactions, summary.month).filter(
    (t) => t.type === 'expense'
  );
  if (monthExpenses.length > 0) {
    const largest = monthExpenses.reduce((max, t) => (t.amount > max.amount ? t : max), monthExpenses[0]);
    insights.push({
      id: 'largest-expense',
      kind: 'largest-expense',
      title: 'Largest Single Expense',
      detail: `${largest.description} on ${largest.date}.`,
      metric: formatCurrency(largest.amount, currencyConfig),
      tone: 'neutral',
    });
  }

  return insights;
}

export function exportTransactionsToCsv(
  transactions: Transaction[],
  categories: Category[],
  usdToInrRate = 85
): string {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const header = ['Date', 'Type', 'Category', 'Description', 'Amount (USD)', 'Amount (INR)', 'Notes'].join(',');
  const rows = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) =>
      [
        t.date,
        t.type,
        escape(catMap.get(t.categoryId) ?? 'Uncategorized'),
        escape(t.description),
        t.amount.toFixed(2),
        (t.amount * usdToInrRate).toFixed(2),
        escape(t.notes ?? ''),
      ].join(',')
    );
  return [header, ...rows].join('\n');
}
