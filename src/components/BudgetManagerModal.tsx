import { Calculator, Check, Copy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Category, CategorySpendingItem, CurrencyConfig, MonthlyBudget } from '../types/finance';
import { formatCurrency, formatInrFromUsd, formatMonthLabel } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface BudgetManagerModalProps {
  isOpen: boolean;
  month: string;
  currentBudget: MonthlyBudget;
  previousBudget: MonthlyBudget | null;
  categories: Category[];
  breakdown: CategorySpendingItem[];
  currencyConfig: CurrencyConfig;
  onClose: () => void;
  onSave: (budget: MonthlyBudget) => void;
}

export function BudgetManagerModal({
  isOpen,
  month,
  currentBudget,
  previousBudget,
  categories,
  breakdown,
  currencyConfig,
  onClose,
  onSave,
}: BudgetManagerModalProps) {
  const [overallLimit, setOverallLimit] = useState('0');
  const [categoryLimits, setCategoryLimits] = useState<Record<string, string>>({});

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  useEffect(() => {
    if (!isOpen) return;
    setOverallLimit(String(currentBudget.overallLimit || 0));
    const map: Record<string, string> = {};
    for (const cat of expenseCategories) {
      map[cat.id] = String(currentBudget.categoryLimits[cat.id] ?? 0);
    }
    setCategoryLimits(map);
  }, [isOpen, currentBudget, categories]);

  if (!isOpen) return null;

  const spentMap = new Map(breakdown.map((b) => [b.category.id, b.spent]));

  const sumOfCategories = expenseCategories.reduce(
    (sum, cat) => sum + Math.max(0, Number(categoryLimits[cat.id]) || 0),
    0
  );

  const handleCopyPrevious = () => {
    if (!previousBudget) return;
    setOverallLimit(String(previousBudget.overallLimit || 0));
    const map: Record<string, string> = {};
    for (const cat of expenseCategories) {
      map[cat.id] = String(previousBudget.categoryLimits[cat.id] ?? 0);
    }
    setCategoryLimits(map);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCategories: Record<string, number> = {};
    for (const cat of expenseCategories) {
      const val = Number(categoryLimits[cat.id]);
      if (Number.isFinite(val) && val > 0) {
        cleanCategories[cat.id] = Math.round(val * 100) / 100;
      }
    }
    const cleanOverall = Math.max(0, Math.round((Number(overallLimit) || 0) * 100) / 100);
    onSave({
      month,
      overallLimit: cleanOverall,
      categoryLimits: cleanCategories,
    });
    onClose();
  };

  const overallNum = Math.max(0, Number(overallLimit) || 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 id="budget-modal-title" className="text-lg font-bold text-slate-900">
              Monthly Budgets — {formatMonthLabel(month)}
            </h2>
            <p className="text-xs text-slate-500">
              Set an overall monthly cap and category-specific limits (USD with live INR equivalent)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Close budget manager"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Overall Monthly Budget */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label htmlFor="overall-budget" className="block text-sm font-bold text-slate-900">
                  Overall Monthly Spending Limit (USD)
                </label>
                <p className="text-xs text-slate-500">
                  Category allocations currently total{' '}
                  <span className="font-semibold text-slate-700 tabular-nums">
                    {formatCurrency(sumOfCategories, currencyConfig)}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {previousBudget && (
                  <button
                    type="button"
                    onClick={handleCopyPrevious}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Prev Month
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOverallLimit(String(sumOfCategories))}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2.5 py-1.5 rounded-lg cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  Match Sum
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                id="overall-budget"
                type="number"
                min="0"
                step="10"
                value={overallLimit}
                onChange={(e) => setOverallLimit(e.target.value)}
                className="w-full sm:w-48 px-3.5 py-2 text-base font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 tabular-nums"
              />
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                ≈ {formatInrFromUsd(overallNum, currencyConfig.usdToInrRate)}
              </span>
            </div>
          </div>

          {/* Per-Category Limits */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Category Limits (USD / INR)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {expenseCategories.map((cat) => {
                const spent = spentMap.get(cat.id) ?? 0;
                const limitVal = Number(categoryLimits[cat.id]) || 0;
                const over = limitVal > 0 && spent > limitVal;

                return (
                  <div
                    key={cat.id}
                    className="p-3 rounded-xl border border-slate-200/80 bg-white flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: cat.color }}
                      >
                        <CategoryIcon icon={cat.icon} className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {cat.name}
                        </div>
                        <div
                          className={`text-[11px] tabular-nums truncate ${
                            over ? 'text-rose-600 font-semibold' : 'text-slate-400'
                          }`}
                        >
                          Spent: {formatCurrency(spent, currencyConfig)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <input
                        type="number"
                        min="0"
                        step="5"
                        aria-label={`${cat.name} budget`}
                        value={categoryLimits[cat.id] ?? '0'}
                        onChange={(e) =>
                          setCategoryLimits((prev) => ({
                            ...prev,
                            [cat.id]: e.target.value,
                          }))
                        }
                        className="w-24 px-2.5 py-1.5 text-xs font-semibold text-right border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 tabular-nums"
                      />
                      <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                        {formatInrFromUsd(limitVal, currencyConfig.usdToInrRate)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Save Budgets
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
