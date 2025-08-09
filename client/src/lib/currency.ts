/**
 * Currency formatting utilities for Uzbek Som (UZS)
 */

export function formatUZS(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `${numAmount.toLocaleString('uz-UZ')} UZS`;
}

export function formatUZSSimple(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `${numAmount.toLocaleString()} som`;
}