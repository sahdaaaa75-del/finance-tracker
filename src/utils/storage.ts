import { createSeedState } from '../data/seedData';
import type { FinanceState } from '../types/finance';

const STORAGE_KEY = 'ledgerflow_finance_state_v1';

export function loadFinanceState(): FinanceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveFinanceState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<FinanceState>;
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) {
      throw new Error('Invalid persisted state');
    }
    return {
      transactions: parsed.transactions,
      categories: parsed.categories,
      budgets: parsed.budgets ?? {},
      currency: parsed.currency ?? 'USD',
      currencyMode: parsed.currencyMode ?? 'both',
      usdToInrRate:
        typeof parsed.usdToInrRate === 'number' && parsed.usdToInrRate > 0
          ? parsed.usdToInrRate
          : 85,
    };
  } catch {
    const seed = createSeedState();
    saveFinanceState(seed);
    return seed;
  }
}

export function saveFinanceState(state: FinanceState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetFinanceState(): FinanceState {
  const seed = createSeedState();
  saveFinanceState(seed);
  return seed;
}
