import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutDashboard,
  ListOrdered,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Undo2,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BudgetManagerModal } from './components/BudgetManagerModal';
import { HighSpendingAndInsights } from './components/HighSpendingAndInsights';
import { SpendingCharts } from './components/SpendingCharts';
import { SummaryCards } from './components/SummaryCards';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsTable } from './components/TransactionsTable';
import type {
  Category,
  CurrencyConfig,
  CurrencyMode,
  FinanceState,
  MonthlyBudget,
  Transaction,
  TransactionType,
} from './types/finance';
import {
  computeCategoryBreakdown,
  computeDailySpending,
  computeMonthlySummary,
  computeMonthlyTrends,
  exportTransactionsToCsv,
  generateBudgetAlerts,
  generateSpendingInsights,
  getEffectiveBudget,
} from './utils/financeAnalytics';
import { formatMonthLabel, getCurrentMonthKey, shiftMonthKey } from './utils/formatters';
import { loadFinanceState, resetFinanceState, saveFinanceState } from './utils/storage';

type TabView = 'overview' | 'transactions';

interface ToastState {
  id: string;
  message: string;
  undoTx?: Transaction;
}

export function App() {
  const [state, setState] = useState<FinanceState>(() => loadFinanceState());
  const [activeMonth, setActiveMonth] = useState<string>(() => getCurrentMonthKey());
  const [activeTab, setActiveTab] = useState<TabView>('overview');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    saveFinanceState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const currencyConfig: CurrencyConfig = useMemo(
    () => ({
      mode: state.currencyMode,
      usdToInrRate: state.usdToInrRate,
    }),
    [state.currencyMode, state.usdToInrRate]
  );

  const previousMonth = useMemo(() => shiftMonthKey(activeMonth, -1), [activeMonth]);

  const summary = useMemo(
    () => computeMonthlySummary(state.transactions, state.budgets, activeMonth),
    [state.transactions, state.budgets, activeMonth]
  );

  const previousSummary = useMemo(
    () => computeMonthlySummary(state.transactions, state.budgets, previousMonth),
    [state.transactions, state.budgets, previousMonth]
  );

  const breakdown = useMemo(
    () =>
      computeCategoryBreakdown(
        state.transactions,
        state.categories,
        state.budgets,
        activeMonth
      ),
    [state.transactions, state.categories, state.budgets, activeMonth]
  );

  const trends = useMemo(
    () => computeMonthlyTrends(state.transactions, activeMonth, 6),
    [state.transactions, activeMonth]
  );

  const dailySpending = useMemo(
    () => computeDailySpending(state.transactions, activeMonth),
    [state.transactions, activeMonth]
  );

  const alerts = useMemo(
    () => generateBudgetAlerts(summary, breakdown, currencyConfig),
    [summary, breakdown, currencyConfig]
  );

  const insights = useMemo(
    () =>
      generateSpendingInsights(
        summary,
        breakdown,
        state.transactions,
        previousSummary,
        currencyConfig
      ),
    [summary, breakdown, state.transactions, previousSummary, currencyConfig]
  );

  const currentBudget = useMemo(
    () => getEffectiveBudget(state.budgets, activeMonth),
    [state.budgets, activeMonth]
  );

  const previousBudget = useMemo(
    () => (state.budgets[previousMonth] ? state.budgets[previousMonth] : null),
    [state.budgets, previousMonth]
  );

  const handleSaveTransaction = (data: {
    id?: string;
    type: TransactionType;
    amount: number;
    categoryId: string;
    description: string;
    date: string;
    notes?: string;
  }) => {
    const txMonth = data.date.slice(0, 7);
    if (data.id) {
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === data.id
            ? {
                ...t,
                type: data.type,
                amount: data.amount,
                categoryId: data.categoryId,
                description: data.description,
                date: data.date,
                notes: data.notes,
              }
            : t
        ),
      }));
      setToast({ id: String(Date.now()), message: `Updated "${data.description}".` });
    } else {
      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: data.type,
        amount: data.amount,
        categoryId: data.categoryId,
        description: data.description,
        date: data.date,
        notes: data.notes,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        transactions: [newTx, ...prev.transactions],
      }));
      setToast({ id: String(Date.now()), message: `Added "${data.description}".` });
    }

    if (txMonth !== activeMonth) {
      setActiveMonth(txMonth);
    }
  };

  const handleDeleteTransaction = (tx: Transaction) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== tx.id),
    }));
    setToast({
      id: String(Date.now()),
      message: `Deleted "${tx.description}".`,
      undoTx: tx,
    });
  };

  const handleUndoDelete = (tx: Transaction) => {
    setState((prev) => ({
      ...prev,
      transactions: [tx, ...prev.transactions],
    }));
    setToast(null);
  };

  const handleCreateCategory = (cat: {
    name: string;
    type: TransactionType;
    color: string;
  }): Category => {
    const newCat: Category = {
      id: `cat-custom-${Date.now()}`,
      name: cat.name,
      type: cat.type,
      color: cat.color,
      icon: 'tag',
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
    return newCat;
  };

  const handleSaveBudget = (budget: MonthlyBudget) => {
    setState((prev) => ({
      ...prev,
      budgets: {
        ...prev.budgets,
        [budget.month]: budget,
      },
    }));
    setToast({
      id: String(Date.now()),
      message: `Saved monthly budgets for ${formatMonthLabel(budget.month)}.`,
    });
  };

  const handleExportCsv = () => {
    const csv = exportTransactionsToCsv(
      state.transactions,
      state.categories,
      state.usdToInrRate
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ledgerflow-transactions-${activeMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setToast({ id: String(Date.now()), message: 'Exported transactions (USD & INR) to CSV.' });
  };

  const handleResetDemo = () => {
    const fresh = resetFinanceState();
    setState(fresh);
    setActiveMonth(getCurrentMonthKey());
    setSelectedCategoryFilter('all');
    setToast({ id: String(Date.now()), message: 'Restored sample financial data.' });
  };

  const handleCategoryDrilldown = (categoryId: string) => {
    setSelectedCategoryFilter(categoryId);
    setActiveTab('transactions');
  };

  const handleCurrencyModeChange = (mode: CurrencyMode) => {
    setState((prev) => ({ ...prev, currencyMode: mode }));
  };

  const handleExchangeRateChange = (val: string) => {
    const num = Number(val);
    if (Number.isFinite(num) && num > 0 && num <= 1000) {
      setState((prev) => ({ ...prev, usdToInrRate: num }));
    }
  };

  const currentSystemMonth = getCurrentMonthKey();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Tabs */}
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
                  LedgerFlow
                </h1>
                <p className="text-[11px] text-slate-500 mt-0.5">Personal Finance & Budgets</p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl" aria-label="Primary Views">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'overview'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('transactions')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'transactions'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" />
                Transactions
              </button>
            </nav>
          </div>

          {/* Month Switcher + Currency Switcher + Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Currency Display Mode & Exchange Rate */}
            <div className="inline-flex items-center gap-1.5 bg-slate-100 rounded-xl p-1">
              {(
                [
                  { id: 'both', label: '$ + ₹' },
                  { id: 'usd', label: '$ USD' },
                  { id: 'inr', label: '₹ INR' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleCurrencyModeChange(opt.id)}
                  className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                    state.currencyMode === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                  title={`Display amounts in ${opt.label}`}
                >
                  {opt.label}
                </button>
              ))}
              <div className="hidden sm:inline-flex items-center gap-1 pl-1.5 pr-1 border-l border-slate-200 text-[11px] text-slate-600">
                <span>1$=₹</span>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  step="0.5"
                  aria-label="USD to INR exchange rate"
                  value={state.usdToInrRate}
                  onChange={(e) => handleExchangeRateChange(e.target.value)}
                  className="w-12 px-1 py-0.5 text-[11px] font-bold text-slate-800 bg-white border border-slate-200 rounded-md text-center tabular-nums focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Month Navigator */}
            <div className="inline-flex items-center bg-slate-100 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setActiveMonth((m) => shiftMonthKey(m, -1))}
                className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-xs font-bold text-slate-800 min-w-[116px] text-center inline-flex items-center justify-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {formatMonthLabel(activeMonth)}
              </span>
              <button
                type="button"
                onClick={() => setActiveMonth((m) => shiftMonthKey(m, 1))}
                className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {activeMonth !== currentSystemMonth && (
              <button
                type="button"
                onClick={() => setActiveMonth(currentSystemMonth)}
                className="text-xs font-semibold text-indigo-600 hover:bg-indigo-50 px-2.5 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Current
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsBudgetModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Budgets</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 px-3 py-2 rounded-xl transition-colors cursor-pointer"
              title="Export all transactions (USD & INR) to CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 px-2.5 py-2 rounded-xl transition-colors cursor-pointer"
              title="Restore sample dataset"
              aria-label="Reset demo data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingTx(null);
                setIsTxModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 px-3.5 py-2 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Entry
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden px-4 pb-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg text-center cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg text-center cursor-pointer ${
              activeTab === 'transactions'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            Transactions
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === 'overview' ? (
          <>
            <SummaryCards
              summary={summary}
              previousSummary={previousSummary}
              currencyConfig={currencyConfig}
              onEditBudgets={() => setIsBudgetModalOpen(true)}
            />

            <SpendingCharts
              breakdown={breakdown}
              trends={trends}
              dailySpending={dailySpending}
              activeMonth={activeMonth}
              currencyConfig={currencyConfig}
              onSelectMonth={(m) => setActiveMonth(m)}
              onSelectCategory={handleCategoryDrilldown}
            />

            <HighSpendingAndInsights
              breakdown={breakdown}
              alerts={alerts}
              insights={insights}
              currencyConfig={currencyConfig}
              onEditBudgets={() => setIsBudgetModalOpen(true)}
              onFilterByCategory={handleCategoryDrilldown}
            />

            <TransactionsTable
              transactions={state.transactions}
              categories={state.categories}
              activeMonth={activeMonth}
              currencyConfig={currencyConfig}
              selectedCategoryFilter={selectedCategoryFilter}
              onChangeCategoryFilter={setSelectedCategoryFilter}
              onAddTransaction={() => {
                setEditingTx(null);
                setIsTxModalOpen(true);
              }}
              onEditTransaction={(tx) => {
                setEditingTx(tx);
                setIsTxModalOpen(true);
              }}
              onDeleteTransaction={handleDeleteTransaction}
              compact
              onViewAll={() => setActiveTab('transactions')}
            />
          </>
        ) : (
          <TransactionsTable
            transactions={state.transactions}
            categories={state.categories}
            activeMonth={activeMonth}
            currencyConfig={currencyConfig}
            selectedCategoryFilter={selectedCategoryFilter}
            onChangeCategoryFilter={setSelectedCategoryFilter}
            onAddTransaction={() => {
              setEditingTx(null);
              setIsTxModalOpen(true);
            }}
            onEditTransaction={(tx) => {
              setEditingTx(tx);
              setIsTxModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}
      </main>

      {/* Modals */}
      <TransactionModal
        isOpen={isTxModalOpen}
        editingTransaction={editingTx}
        categories={state.categories}
        defaultMonth={activeMonth}
        currencyConfig={currencyConfig}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
        onCreateCategory={handleCreateCategory}
      />

      <BudgetManagerModal
        isOpen={isBudgetModalOpen}
        month={activeMonth}
        currentBudget={currentBudget}
        previousBudget={previousBudget}
        categories={state.categories}
        breakdown={breakdown}
        currencyConfig={currencyConfig}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={handleSaveBudget}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-2xl shadow-lg border border-slate-700"
        >
          <span>{toast.message}</span>
          {toast.undoTx && (
            <button
              type="button"
              onClick={() => handleUndoDelete(toast.undoTx!)}
              className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
