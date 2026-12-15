import { ArrowDownRight, ArrowUpRight, PiggyBank, SlidersHorizontal, TrendingDown, TrendingUp } from 'lucide-react';
import type { CurrencyConfig, MonthlySummary } from '../types/finance';
import { formatCurrency, getCurrencyParts } from '../utils/formatters';

interface SummaryCardsProps {
  summary: MonthlySummary;
  previousSummary: MonthlySummary;
  currencyConfig: CurrencyConfig;
  onEditBudgets: () => void;
}

export function SummaryCards({
  summary,
  previousSummary,
  currencyConfig,
  onEditBudgets,
}: SummaryCardsProps) {
  const expenseDeltaPct =
    previousSummary.totalExpenses > 0
      ? ((summary.totalExpenses - previousSummary.totalExpenses) / previousSummary.totalExpenses) * 100
      : null;

  const budgetPct = summary.budgetUsedPercent ?? 0;
  const clampedPct = Math.min(budgetPct, 100);
  const budgetTone =
    budgetPct > 100
      ? 'bg-rose-500'
      : budgetPct >= 80
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const incomeParts = getCurrencyParts(summary.totalIncome, currencyConfig);
  const expenseParts = getCurrencyParts(summary.totalExpenses, currencyConfig);
  const netParts = getCurrencyParts(Math.abs(summary.netBalance), currencyConfig);

  return (
    <section aria-label="Monthly Financial Summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Total Income */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Monthly Income
          </span>
          <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ArrowDownRight className="w-4 h-4" />
          </span>
        </div>
        <div className="text-2xl font-bold text-slate-900 tabular-nums font-display">
          {incomeParts.primary}
        </div>
        {incomeParts.secondary && (
          <div className="text-xs font-semibold text-emerald-700 tabular-nums mt-0.5">
            {incomeParts.secondary}
          </div>
        )}
        <p className="mt-1.5 text-xs text-slate-500">
          {summary.incomeCount} income {summary.incomeCount === 1 ? 'entry' : 'entries'} recorded
        </p>
      </div>

      {/* Total Expenses */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Monthly Expenses
          </span>
          <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
        <div className="text-2xl font-bold text-slate-900 tabular-nums font-display">
          {expenseParts.primary}
        </div>
        {expenseParts.secondary && (
          <div className="text-xs font-semibold text-slate-600 tabular-nums mt-0.5">
            {expenseParts.secondary}
          </div>
        )}
        <div className="mt-1.5 flex items-center gap-2 text-xs">
          <span className="text-slate-500">
            {summary.expenseCount} {summary.expenseCount === 1 ? 'expense' : 'expenses'}
          </span>
          {expenseDeltaPct !== null && (
            <span
              className={`inline-flex items-center gap-0.5 font-medium px-1.5 py-0.5 rounded-md ${
                expenseDeltaPct > 5
                  ? 'bg-rose-50 text-rose-700'
                  : expenseDeltaPct < -5
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {expenseDeltaPct >= 0 ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {expenseDeltaPct >= 0 ? '+' : ''}
              {expenseDeltaPct.toFixed(0)}% vs prev
            </span>
          )}
        </div>
      </div>

      {/* Net Balance & Savings Rate */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Net Balance
          </span>
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              summary.netBalance >= 0
                ? 'bg-indigo-50 text-indigo-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            <PiggyBank className="w-4 h-4" />
          </span>
        </div>
        <div
          className={`text-2xl font-bold tabular-nums font-display ${
            summary.netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
          }`}
        >
          {summary.netBalance >= 0 ? '' : '-'}
          {netParts.primary}
        </div>
        {netParts.secondary && (
          <div
            className={`text-xs font-semibold tabular-nums mt-0.5 ${
              summary.netBalance >= 0 ? 'text-indigo-700' : 'text-rose-600'
            }`}
          >
            {summary.netBalance >= 0 ? '' : '-'}
            {netParts.secondary}
          </div>
        )}
        <div className="mt-1.5 flex items-center gap-2 text-xs">
          {summary.totalIncome > 0 ? (
            <span
              className={`font-medium px-1.5 py-0.5 rounded-md ${
                summary.savingsRate >= 20
                  ? 'bg-emerald-50 text-emerald-700'
                  : summary.savingsRate >= 0
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {summary.savingsRate.toFixed(1)}% savings rate
            </span>
          ) : (
            <span className="text-slate-500">Add income to track savings rate</span>
          )}
        </div>
      </div>

      {/* Budget Progress */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Monthly Budget
          </span>
          <button
            type="button"
            onClick={onEditBudgets}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-2 py-1 rounded-lg transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Adjust
          </button>
        </div>

        {summary.overallBudget > 0 && summary.budgetRemaining !== null ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-slate-900 tabular-nums font-display">
                {budgetPct.toFixed(0)}%
              </span>
              <span className="text-xs text-slate-500 tabular-nums text-right">
                of {formatCurrency(summary.overallBudget, currencyConfig)}
              </span>
            </div>
            <div className="mt-2.5 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${budgetTone}`}
                style={{ width: `${clampedPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-600 tabular-nums">
              {summary.budgetRemaining >= 0 ? (
                <>
                  <span className="font-semibold text-emerald-700">
                    {formatCurrency(summary.budgetRemaining, currencyConfig)}
                  </span>{' '}
                  remaining this month
                </>
              ) : (
                <>
                  <span className="font-semibold text-rose-600">
                    {formatCurrency(Math.abs(summary.budgetRemaining), currencyConfig)}
                  </span>{' '}
                  over monthly budget
                </>
              )}
            </p>
          </>
        ) : (
          <div className="py-2">
            <p className="text-sm text-slate-500">No monthly budget set yet.</p>
            <button
              type="button"
              onClick={onEditBudgets}
              className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              + Set monthly budget
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
