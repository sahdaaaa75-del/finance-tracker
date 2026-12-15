import { Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORY_COLOR_SWATCHES } from '../data/categories';
import type { Category, CurrencyConfig, Transaction, TransactionType } from '../types/finance';
import { formatInrFromUsd, formatUsd, getTodayDateString } from '../utils/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  categories: Category[];
  defaultMonth: string;
  currencyConfig: CurrencyConfig;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    type: TransactionType;
    amount: number;
    categoryId: string;
    description: string;
    date: string;
    notes?: string;
  }) => void;
  onCreateCategory: (cat: { name: string; type: TransactionType; color: string }) => Category;
}

export function TransactionModal({
  isOpen,
  editingTransaction,
  categories,
  defaultMonth,
  currencyConfig,
  onClose,
  onSave,
  onCreateCategory,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [inputCurrency, setInputCurrency] = useState<'USD' | 'INR'>('USD');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Inline custom category creation
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLOR_SWATCHES[0]);

  useEffect(() => {
    if (!isOpen) return;
    const preferredInput: 'USD' | 'INR' = currencyConfig.mode === 'inr' ? 'INR' : 'USD';
    setInputCurrency(preferredInput);

    if (editingTransaction) {
      setType(editingTransaction.type);
      const initialAmount =
        preferredInput === 'INR'
          ? Math.round(editingTransaction.amount * currencyConfig.usdToInrRate)
          : editingTransaction.amount;
      setAmount(String(initialAmount));
      setCategoryId(editingTransaction.categoryId);
      setDescription(editingTransaction.description);
      setDate(editingTransaction.date);
      setNotes(editingTransaction.notes ?? '');
    } else {
      const defaultType: TransactionType = 'expense';
      const matchingCats = categories.filter((c) => c.type === defaultType);
      const today = getTodayDateString();
      const defaultDate = today.startsWith(defaultMonth) ? today : `${defaultMonth}-15`;
      setType(defaultType);
      setAmount('');
      setCategoryId(matchingCats[0]?.id ?? '');
      setDescription('');
      setDate(defaultDate);
      setNotes('');
    }
    setError('');
    setShowNewCat(false);
    setNewCatName('');
  }, [isOpen, editingTransaction, categories, defaultMonth, currencyConfig.mode, currencyConfig.usdToInrRate]);

  if (!isOpen) return null;

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const matching = categories.filter((c) => c.type === nextType);
    if (!matching.some((c) => c.id === categoryId)) {
      setCategoryId(matching[0]?.id ?? '');
    }
    setShowNewCat(false);
  };

  const handleToggleInputCurrency = (nextCurr: 'USD' | 'INR') => {
    if (nextCurr === inputCurrency) return;
    const numeric = Number(amount);
    if (Number.isFinite(numeric) && numeric > 0) {
      const converted =
        nextCurr === 'INR'
          ? Math.round(numeric * currencyConfig.usdToInrRate)
          : Math.round((numeric / currencyConfig.usdToInrRate) * 100) / 100;
      setAmount(String(converted));
    }
    setInputCurrency(nextCurr);
  };

  const handleAddCustomCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    const created = onCreateCategory({ name: trimmed, type, color: newCatColor });
    setCategoryId(created.id);
    setNewCatName('');
    setShowNewCat(false);
  };

  const numericInput = Number(amount);
  const equivalentUsd =
    Number.isFinite(numericInput) && numericInput > 0
      ? inputCurrency === 'INR'
        ? numericInput / currencyConfig.usdToInrRate
        : numericInput
      : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(numericInput) || numericInput <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!description.trim()) {
      setError('Please enter a short description.');
      return;
    }
    if (!date) {
      setError('Please choose a transaction date.');
      return;
    }
    if (!categoryId) {
      setError('Please select a category.');
      return;
    }

    onSave({
      id: editingTransaction?.id,
      type,
      amount: Math.round(equivalentUsd * 100) / 100,
      categoryId,
      description: description.trim(),
      date,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="tx-modal-title" className="text-lg font-bold text-slate-900">
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                type === 'expense'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                type === 'income'
                  ? 'bg-white text-emerald-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Income
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Amount & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="tx-amount" className="block text-xs font-semibold text-slate-700">
                  Amount ({inputCurrency === 'USD' ? '$' : '₹'})
                </label>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => handleToggleInputCurrency('USD')}
                    className={`px-1.5 py-0.5 rounded-md cursor-pointer ${
                      inputCurrency === 'USD'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    $ USD
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleInputCurrency('INR')}
                    className={`px-1.5 py-0.5 rounded-md cursor-pointer ${
                      inputCurrency === 'INR'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    ₹ INR
                  </button>
                </div>
              </div>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={inputCurrency === 'USD' ? '0.00' : '0'}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 tabular-nums"
              />
              {equivalentUsd > 0 && (
                <div className="mt-1 text-[11px] font-medium text-slate-500 tabular-nums">
                  {inputCurrency === 'USD'
                    ? `≈ ${formatInrFromUsd(equivalentUsd, currencyConfig.usdToInrRate)}`
                    : `≈ ${formatUsd(equivalentUsd)}`}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="tx-date" className="block text-xs font-semibold text-slate-700 mb-1">
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="tx-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <input
              id="tx-desc"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={type === 'expense' ? 'e.g., Trader Joe’s Groceries' : 'e.g., Monthly Salary'}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Category */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="tx-category" className="block text-xs font-semibold text-slate-700">
                Category
              </label>
              <button
                type="button"
                onClick={() => setShowNewCat((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                New Category
              </button>
            </div>

            <select
              id="tx-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {showNewCat && (
              <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {CATEGORY_COLOR_SWATCHES.slice(0, 7).map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewCatColor(color)}
                        className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                          newCatColor === color ? 'ring-2 ring-offset-1 ring-slate-800 scale-110' : ''
                        }`}
                        style={{ backgroundColor: color }}
                        aria-label={`Select color ${color}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCustomCategory}
                    className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1 rounded-lg cursor-pointer"
                  >
                    Create
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="tx-notes" className="block text-xs font-semibold text-slate-700 mb-1">
              Notes <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="tx-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Merchant, payment method, or tag..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              {editingTransaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
