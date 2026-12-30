import { STORE_CONFIG } from './config';

/**
 * Formats an integer amount in minor currency units (e.g., pesewas for GHS)
 * into a localized currency display string.
 */
export function formatMoney(amountMinor, currency = STORE_CONFIG.currency) {
  const safeAmount =
    typeof amountMinor === 'number' && Number.isFinite(amountMinor) ? amountMinor : 0;

  return new Intl.NumberFormat(STORE_CONFIG.locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount / STORE_CONFIG.minorUnitFactor);
}

/**
 * Converts a major currency amount (e.g., 49.99 GHS) to integer minor units (4999 pesewas).
 * Throws if the input is not a valid finite non-negative number.
 */
export function toMinorUnits(amountMajor) {
  const parsed = typeof amountMajor === 'string' ? Number(amountMajor) : amountMajor;
  if (typeof parsed !== 'number' || !Number.isFinite(parsed) || parsed < 0) {
    throw new Error('Amount must be a finite non-negative number.');
  }
  return Math.round(parsed * STORE_CONFIG.minorUnitFactor);
}
