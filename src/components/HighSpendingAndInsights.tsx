import { AlertTriangle, BellRing, Flame, Info, Lightbulb, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { BudgetAlert, CategorySpendingItem, CurrencyConfig, SpendingInsight } from '../types/finance';
import { formatCurrency, getCurrencyParts } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface HighSpendingAndInsightsProps {
  breakdown: CategorySpendingItem[];
  alerts: BudgetAlert[];
  insights: SpendingInsight[];
  currencyConfig: CurrencyConfig;
  onEditBudgets: () => void;
  onFilterByCategory: (categoryId: string) => void;
}

export function HighSpendingAndInsights({
  breakdown,
  alerts,
  insights,
  currencyConfig,
  onEditBudgets,
  onFilterByCategory,
}: HighSpendingAndInsightsProps) {
  const activeOrBudgeted = breakdown.filter((b) => b.spent > 0 || b.budget > 0);
  const topHighSpendThreshold =
    activeOrBudgeted.length > 0 ? activeOrBudgeted[0].spent * 0.5 : 0;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 items-start gap-5">
      {/* High-Spending Categories & Budget Tracker */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              High-Spending Categories & Budgets
            </h2>
            <p className="text-xs text-slate-500">
              Ranked by monthly spend so high-impact categories stand out immediately
            </p>
          </div>
          <button
            type="button"
            onClick={onEditBudgets}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Manage Budgets
          </button>
        </div>

        {activeOrBudgeted.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            No category spending or budgets configured for this month yet.
          </div>
        ) : (
          <div className="space-y-3.5">
            {activeOrBudgeted.map((item, index) => {
              const isTopSpender = item.spent > 0 && (index < 2 || item.spent >= topHighSpendThreshold);
              const pctUsed = item.percentOfBudget ?? 0;
              const barWidth = item.budget > 0 ? Math.min(pctUsed, 100) : Math.min(item.percentOfSpending, 100);

              const spentParts = getCurrencyParts(item.spent, currencyConfig);
              const budgetParts = getCurrencyParts(item.budget, currencyConfig);

              const barColor =
                item.status === 'over'
                  ? 'bg-rose-500'
                  : item.status === 'warning'
                  ? 'bg-amber-500'
                  : item.status === 'safe'
                  ? 'bg-emerald-500'
                  : 'bg-slate-400';

              return (
                <div
                  key={item.category.id}
                  className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/40 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => onFilterByCategory(item.category.id)}
                      className="flex items-center gap-2.5 text-left group cursor-pointer"
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: item.category.color }}
                      >
                        <CategoryIcon icon={item.category.icon} className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {item.category.name}
                          </span>
                          {item.status === 'over' && (
                            <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                              Over Budget
                            </span>
                          )}
                          {item.status === 'warning' && (
                            <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                              Near Limit
                            </span>
                          )}
                          {isTopSpender && item.percentOfSpending >= 12 && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200/70">
                              High Spend ({item.percentOfSpending.toFixed(0)}%)
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500">
                          {item.transactionCount} transaction{item.transactionCount === 1 ? '' : 's'}
                          {item.momDeltaPercent !== null && item.spent > 0 && (
                            <>
                              {' '}·{' '}
                              <span
                                className={
                                  item.momDeltaPercent > 15
                                    ? 'text-rose-600 font-medium'
                                    : item.momDeltaPercent < -10
                                    ? 'text-emerald-600 font-medium'
                                    : ''
                                }
                              >
                                {item.momDeltaPercent >= 0 ? '+' : ''}
                                {item.momDeltaPercent.toFixed(0)}% MoM
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                    </button>

                    <div className="text-right tabular-nums">
                      <div className="text-sm font-bold text-slate-900">
                        {spentParts.primary}
                        {item.budget > 0 && (
                          <span className="text-xs font-normal text-slate-500">
                            {' '}/ {budgetParts.primary}
                          </span>
                        )}
                      </div>
                      {spentParts.secondary && (
                        <div className="text-[11px] font-medium text-slate-500">
                          {spentParts.secondary}
                          {item.budget > 0 && budgetParts.secondary && ` / ${budgetParts.secondary}`}
                        </div>
                      )}
                      <div className="text-[11px] text-slate-500">
                        {item.budget > 0 ? (
                          item.remaining >= 0 ? (
                            <span className="text-emerald-700 font-medium">
                              {formatCurrency(item.remaining, currencyConfig)} left
                            </span>
                          ) : (
                            <span className="text-rose-600 font-semibold">
                              {formatCurrency(Math.abs(item.remaining), currencyConfig)} over
                            </span>
                          )
                        ) : (
                          <span>No budget limit</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="w-full h-2 bg-slate-200/70 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Budget Alerts & Spending Insights */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        {/* Budget Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BellRing className="w-4 h-4 text-amber-500" />
              Budget Alerts
            </h2>
            {alerts.length > 0 && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
                {alerts.length} active
              </span>
            )}
          </div>

          {alerts.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/70 text-emerald-800 text-xs">
              <p className="font-semibold">All budgets are on track</p>
              <p className="mt-0.5 text-emerald-700">
                None of your category or monthly limits have crossed the 80% warning threshold.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {alerts.map((alert) => {
                const styles =
                  alert.severity === 'danger'
                    ? 'bg-rose-50 border-rose-200/80 text-rose-900'
                    : alert.severity === 'warning'
                    ? 'bg-amber-50 border-amber-200/80 text-amber-900'
                    : 'bg-sky-50 border-sky-200/80 text-sky-900';

                const Icon =
                  alert.severity === 'danger' || alert.severity === 'warning'
                    ? AlertTriangle
                    : Info;

                return (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-xl border flex items-start gap-2.5 ${styles}`}
                  >
                    <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold">{alert.title}</div>
                      <p className="text-xs opacity-90 mt-0.5 leading-relaxed">{alert.message}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Smart Spending Insights */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Spending Insights
            </h2>
            <Lightbulb className="w-4 h-4 text-slate-400" />
          </div>

          {insights.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Record transactions to unlock personalized monthly insights.
            </p>
          ) : (
            <div className="space-y-3">
              {insights.map((insight) => {
                const badgeClass =
                  insight.tone === 'positive'
                    ? 'bg-emerald-50 text-emerald-700'
                    : insight.tone === 'alert'
                    ? 'bg-rose-50 text-rose-700'
                    : insight.tone === 'caution'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-slate-100 text-slate-700';

                return (
                  <div
                    key={insight.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">{insight.title}</span>
                      {insight.metric && (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-md tabular-nums text-right ${badgeClass}`}>
                          {insight.metric}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{insight.detail}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
