import { useState } from 'react';
import type { CategorySpendingItem, CurrencyConfig, DailySpendPoint, MonthlyTrendPoint } from '../types/finance';
import { formatCurrency, getCurrencyParts } from '../utils/formatters';

interface SpendingChartsProps {
  breakdown: CategorySpendingItem[];
  trends: MonthlyTrendPoint[];
  dailySpending: DailySpendPoint[];
  activeMonth: string;
  currencyConfig: CurrencyConfig;
  onSelectMonth: (month: string) => void;
  onSelectCategory?: (categoryId: string) => void;
}

export function SpendingCharts({
  breakdown,
  trends,
  dailySpending,
  activeMonth,
  currencyConfig,
  onSelectMonth,
  onSelectCategory,
}: SpendingChartsProps) {
  const [hoveredSliceId, setHoveredSliceId] = useState<string | null>(null);
  const [hoveredTrendMonth, setHoveredTrendMonth] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<DailySpendPoint | null>(null);

  const activeCategories = breakdown.filter((b) => b.spent > 0);
  const totalSpent = activeCategories.reduce((sum, b) => sum + b.spent, 0);

  // Build SVG Donut chart segments
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const slices = activeCategories.map((item) => {
    const fraction = totalSpent > 0 ? item.spent / totalSpent : 0;
    const dashLength = fraction * circumference;
    const slice = {
      item,
      dashArray: `${dashLength} ${circumference - dashLength}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += dashLength;
    return slice;
  });

  const hoveredItem =
    activeCategories.find((c) => c.category.id === hoveredSliceId) ?? activeCategories[0] ?? null;

  const centerParts = getCurrencyParts(
    hoveredItem ? hoveredItem.spent : totalSpent,
    currencyConfig,
    true
  );

  // Cash flow bar chart scaling
  const maxTrendValue = Math.max(
    1,
    ...trends.flatMap((t) => [t.income, t.expenses])
  );
  const hoveredTrend = trends.find((t) => t.month === hoveredTrendMonth) ?? null;

  // Daily spending chart scaling
  const maxDailySpend = Math.max(1, ...dailySpending.map((d) => d.dailySpend));
  const activeDaysWithSpend = dailySpending.filter((d) => d.dailySpend > 0);
  const avgDailySpend =
    activeDaysWithSpend.length > 0
      ? totalSpent / dailySpending.length
      : 0;

  return (
    <section aria-label="Spending Charts" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Category Donut Breakdown */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Spending by Category</h2>
            <p className="text-xs text-slate-500">Click or hover a category to inspect</p>
          </div>
          {totalSpent > 0 && (
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full tabular-nums">
              {activeCategories.length} active
            </span>
          )}
        </div>

        {totalSpent > 0 ? (
          <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-5 my-auto">
            {/* Donut SVG */}
            <div className="relative w-44 h-44 shrink-0">
              <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="24"
                />
                {slices.map(({ item, dashArray, dashOffset }) => {
                  const isHovered = hoveredSliceId === item.category.id;
                  return (
                    <circle
                      key={item.category.id}
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke={item.category.color}
                      strokeWidth={isHovered ? 28 : 24}
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-200 cursor-pointer"
                      onMouseEnter={() => setHoveredSliceId(item.category.id)}
                      onMouseLeave={() => setHoveredSliceId(null)}
                      onClick={() => onSelectCategory?.(item.category.id)}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <span className="text-[11px] font-medium text-slate-500 truncate max-w-full">
                  {hoveredItem ? hoveredItem.category.name : 'Total Spent'}
                </span>
                <span className="text-base font-bold text-slate-900 tabular-nums leading-tight">
                  {centerParts.primary}
                </span>
                {centerParts.secondary && (
                  <span className="text-[10px] font-semibold text-slate-600 tabular-nums">
                    {centerParts.secondary}
                  </span>
                )}
                {hoveredItem && (
                  <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
                    {hoveredItem.percentOfSpending.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>

            {/* Category Legend */}
            <div className="w-full space-y-2 max-h-56 overflow-y-auto pr-1">
              {activeCategories.map((item, idx) => {
                const parts = getCurrencyParts(item.spent, currencyConfig);
                return (
                  <button
                    key={item.category.id}
                    type="button"
                    onMouseEnter={() => setHoveredSliceId(item.category.id)}
                    onMouseLeave={() => setHoveredSliceId(null)}
                    onClick={() => onSelectCategory?.(item.category.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                      hoveredSliceId === item.category.id
                        ? 'bg-slate-100'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.category.color }}
                      />
                      <span className="text-xs font-medium text-slate-700 truncate">
                        {item.category.name}
                      </span>
                      {idx === 0 && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 shrink-0">
                          Top
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums text-right">
                      <div>
                        <div className="text-xs font-semibold text-slate-900">
                          {parts.primary}
                        </div>
                        {parts.secondary && (
                          <div className="text-[10px] text-slate-500">{parts.secondary}</div>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 w-9 text-right">
                        {item.percentOfSpending.toFixed(0)}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center py-12 text-center text-sm text-slate-400">
            No expenses recorded for this month yet.
          </div>
        )}
      </div>

      {/* 6-Month Income vs Expenses + Daily Pace */}
      <div className="lg:col-span-7 flex flex-col gap-5">
        {/* 6-Month Cash Flow Bar Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">6-Month Cash Flow Trend</h2>
              <p className="text-xs text-slate-500">Click any month bar to switch period</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 sm:gap-4 pt-6 pb-1 px-1 relative">
            {trends.map((point) => {
              const incH = Math.max(point.income > 0 ? 6 : 0, (point.income / maxTrendValue) * 130);
              const expH = Math.max(point.expenses > 0 ? 6 : 0, (point.expenses / maxTrendValue) * 130);
              const isSelected = point.month === activeMonth;
              return (
                <button
                  key={point.month}
                  type="button"
                  onClick={() => onSelectMonth(point.month)}
                  onMouseEnter={() => setHoveredTrendMonth(point.month)}
                  onMouseLeave={() => setHoveredTrendMonth(null)}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-1 rounded-xl transition-colors cursor-pointer ${
                    isSelected ? 'bg-slate-100/90 ring-1 ring-slate-200' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="h-[132px] flex items-end justify-center gap-1.5 w-full px-1">
                    <div
                      className="w-3.5 sm:w-5 bg-emerald-500/90 hover:bg-emerald-500 rounded-t-md transition-all duration-300"
                      style={{ height: `${incH}px` }}
                      title={`Income: ${formatCurrency(point.income, currencyConfig)}`}
                    />
                    <div
                      className="w-3.5 sm:w-5 bg-indigo-500/90 hover:bg-indigo-600 rounded-t-md transition-all duration-300"
                      style={{ height: `${expH}px` }}
                      title={`Expenses: ${formatCurrency(point.expenses, currencyConfig)}`}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      isSelected ? 'text-slate-900 font-bold' : 'text-slate-500'
                    }`}
                  >
                    {point.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 min-h-[28px]">
            {hoveredTrend ? (
              <>
                <span className="font-semibold text-slate-800">{hoveredTrend.month}</span>
                <div className="flex flex-wrap items-center gap-3 tabular-nums">
                  <span>
                    In: <strong className="text-emerald-700">{formatCurrency(hoveredTrend.income, currencyConfig)}</strong>
                  </span>
                  <span>
                    Out: <strong className="text-indigo-700">{formatCurrency(hoveredTrend.expenses, currencyConfig)}</strong>
                  </span>
                  <span>
                    Net:{' '}
                    <strong className={hoveredTrend.net >= 0 ? 'text-slate-900' : 'text-rose-600'}>
                      {formatCurrency(hoveredTrend.net, currencyConfig)}
                    </strong>
                  </span>
                </div>
              </>
            ) : (
              <span className="text-slate-400">Hover over a month to view exact income, expenses & net savings.</span>
            )}
          </div>
        </div>

        {/* Daily Spending Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Daily Spending Rhythm</h2>
              <p className="text-xs text-slate-500">
                Daily expense peaks across the month · Avg{' '}
                <span className="font-semibold text-slate-700 tabular-nums">
                  {formatCurrency(avgDailySpend, currencyConfig)}/day
                </span>
              </p>
            </div>
            {hoveredDay && (
              <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg tabular-nums">
                {hoveredDay.date}: {formatCurrency(hoveredDay.dailySpend, currencyConfig)}
              </span>
            )}
          </div>

          <div className="h-24 flex items-end gap-[3px] pt-2">
            {dailySpending.map((d) => {
              const barH = d.dailySpend > 0 ? Math.max(6, (d.dailySpend / maxDailySpend) * 80) : 3;
              const isHighDay = d.dailySpend > avgDailySpend * 2 && d.dailySpend > 0;
              return (
                <div
                  key={d.day}
                  onMouseEnter={() => setHoveredDay(d)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                >
                  <div
                    className={`w-full rounded-t-sm transition-all ${
                      d.dailySpend === 0
                        ? 'bg-slate-100'
                        : isHighDay
                        ? 'bg-rose-400 group-hover:bg-rose-500'
                        : 'bg-teal-500/85 group-hover:bg-teal-600'
                    }`}
                    style={{ height: `${barH}px` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-slate-400 tabular-nums">
            <span>Day 1</span>
            <span>Day 15</span>
            <span>Day {dailySpending.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
