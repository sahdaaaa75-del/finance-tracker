import { ArrowUpDown, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Category, CurrencyConfig, Transaction, TransactionType } from '../types/finance';
import { formatDateDisplay, formatMonthLabel, getCurrencyParts } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface TransactionsTableProps {
  transactions: Transaction[];
  categories: Category[];
  activeMonth: string;
  currencyConfig: CurrencyConfig;
  selectedCategoryFilter: string;
  onChangeCategoryFilter: (categoryId: string) => void;
  onAddTransaction: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  compact?: boolean;
  onViewAll?: () => void;
}

type SortField = 'date' | 'amount';

export function TransactionsTable({
  transactions,
  categories,
  activeMonth,
  currencyConfig,
  selectedCategoryFilter,
  onChangeCategoryFilter,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  compact = false,
  onViewAll,
}: TransactionsTableProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [scope, setScope] = useState<'month' | 'all'>('month');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (scope === 'month' && !t.date.startsWith(activeMonth)) return false;
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (selectedCategoryFilter !== 'all' && t.categoryId !== selectedCategoryFilter) return false;
        if (q) {
          const catName = categoryMap.get(t.categoryId)?.name.toLowerCase() ?? '';
          const matchDesc = t.description.toLowerCase().includes(q);
          const matchNotes = (t.notes ?? '').toLowerCase().includes(q);
          const matchCat = catName.includes(q);
          if (!matchDesc && !matchNotes && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortField === 'date') {
          const cmp = a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);
          return sortDir === 'desc' ? -cmp : cmp;
        }
        const cmp = a.amount - b.amount;
        return sortDir === 'desc' ? -cmp : cmp;
      });
  }, [
    transactions,
    scope,
    activeMonth,
    typeFilter,
    selectedCategoryFilter,
    search,
    categoryMap,
    sortField,
    sortDir,
  ]);

  const displayed = compact ? filtered.slice(0, 8) : filtered;

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const hasActiveFilters =
    search.trim() !== '' || typeFilter !== 'all' || selectedCategoryFilter !== 'all';

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header & Controls */}
      <div className="p-5 border-b border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {compact ? 'Recent Transactions' : 'Transaction Ledger'}
            </h2>
            <p className="text-xs text-slate-500">
              {scope === 'month'
                ? `${filtered.length} entries in ${formatMonthLabel(activeMonth)}`
                : `${filtered.length} entries across all months`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!compact && (
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setScope('month')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    scope === 'month'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  This Month
                </button>
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    scope === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Time
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onAddTransaction}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Entry
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description, category, or notes..."
              aria-label="Search transactions"
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-medium">
            {(['all', 'expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-lg capitalize transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'all' ? 'All' : t === 'expense' ? 'Expenses' : 'Income'}
              </button>
            ))}
          </div>

          <select
            value={selectedCategoryFilter}
            onChange={(e) => onChangeCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="all">All Categories</option>
            <optgroup label="Expenses">
              {categories
                .filter((c) => c.type === 'expense')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Income">
              {categories
                .filter((c) => c.type === 'income')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                onChangeCategoryFilter('all');
              }}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 px-2 py-1 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {displayed.length === 0 ? (
        <div className="py-12 px-6 text-center">
          <p className="text-sm font-medium text-slate-600">No matching transactions found.</p>
          <p className="text-xs text-slate-400 mt-1">
            Try adjusting your filters or add a new income or expense entry.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-5">Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('date')}
                    className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                  >
                    Date
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('amount')}
                    className="inline-flex items-center gap-1 hover:text-slate-800 cursor-pointer ml-auto"
                  >
                    Amount
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {displayed.map((tx) => {
                const cat = categoryMap.get(tx.categoryId);
                const isIncome = tx.type === 'income';
                const amountParts = getCurrencyParts(tx.amount, currencyConfig);
                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-slate-900">{tx.description}</div>
                      {tx.notes && (
                        <div className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">
                          {tx.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: cat?.color ?? '#94a3b8' }}
                        />
                        {cat && <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5 text-slate-500" />}
                        {cat?.name ?? 'Uncategorized'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatDateDisplay(tx.date)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right whitespace-nowrap tabular-nums ${
                        isIncome ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      <div className="font-bold">
                        {isIncome ? '+' : '-'}
                        {amountParts.primary}
                      </div>
                      {amountParts.secondary && (
                        <div className="text-[11px] font-medium text-slate-500">
                          {isIncome ? '+' : '-'}
                          {amountParts.secondary}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditTransaction(tx)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                          aria-label={`Edit ${tx.description}`}
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          aria-label={`Delete ${tx.description}`}
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {compact && filtered.length > 8 && onViewAll && (
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Showing 8 of {filtered.length} transactions
          </span>
          <button
            type="button"
            onClick={onViewAll}
            className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            View all transactions →
          </button>
        </div>
      )}
    </section>
  );
}
