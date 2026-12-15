import type { CurrencyConfig } from '../types/finance';

export const DEFAULT_CURRENCY_CONFIG: CurrencyConfig = {
  mode: 'both',
  usdToInrRate: 85,
};

export function formatUsd(amountUsd: number, compact = false): string {
  const absVal = Math.abs(amountUsd);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: compact && absVal >= 10000 ? 'compact' : 'standard',
    minimumFractionDigits: compact && absVal >= 1000 ? 0 : 2,
    maximumFractionDigits: compact && absVal >= 1000 ? 1 : 2,
  }).format(amountUsd);
}

export function formatInrFromUsd(
  amountUsd: number,
  usdToInrRate = 85,
  compact = false
): string {
  const inr = amountUsd * usdToInrRate;
  const absInr = Math.abs(inr);
  const useCompact = compact && absInr >= 100000;
  const useWholeRupees = absInr === 0 || absInr >= 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: useCompact ? 'compact' : 'standard',
    minimumFractionDigits: useCompact ? 0 : useWholeRupees ? 0 : 2,
    maximumFractionDigits: useCompact ? 2 : useWholeRupees ? 0 : 2,
  }).format(inr);
}

export function getCurrencyParts(
  amountUsd: number,
  config: CurrencyConfig = DEFAULT_CURRENCY_CONFIG,
  compact = false
): { primary: string; secondary: string | null } {
  const usdStr = formatUsd(amountUsd, compact);
  const inrStr = formatInrFromUsd(amountUsd, config.usdToInrRate, compact);

  if (config.mode === 'usd') {
    return { primary: usdStr, secondary: null };
  }
  if (config.mode === 'inr') {
    return { primary: inrStr, secondary: null };
  }
  return { primary: usdStr, secondary: inrStr };
}

export function formatCurrency(
  amountUsd: number,
  currencyOrConfig: string | CurrencyConfig = DEFAULT_CURRENCY_CONFIG,
  compact = false
): string {
  if (typeof currencyOrConfig === 'string') {
    return formatUsd(amountUsd, compact);
  }
  const { primary, secondary } = getCurrencyParts(amountUsd, currencyOrConfig, compact);
  return secondary ? `${primary} (${secondary})` : primary;
}

export function formatPercent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey(referenceDate: Date = new Date()): string {
  const y = referenceDate.getFullYear();
  const m = String(referenceDate.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey: string, style: 'short' | 'long' | 'monthOnly' = 'long'): string {
  const [yStr, mStr] = monthKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1, 1);
  if (style === 'monthOnly') {
    return d.toLocaleDateString('en-US', { month: 'short' });
  }
  return d.toLocaleDateString('en-US', {
    month: style === 'short' ? 'short' : 'long',
    year: 'numeric',
  });
}

export function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
