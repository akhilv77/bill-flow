/**
 * Money handling utilities using integer-based calculations (cents)
 * to avoid floating-point precision issues
 */

export function centsToRupees(cents: number): number {
  return cents / 100
}

export function rupeesToCents(rupees: number): number {
  return Math.round(rupees * 100)
}

export function formatMoney(cents: number): string {
  const rupees = centsToRupees(cents)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees)
}

export function formatMoneyWithoutSymbol(cents: number): string {
  const rupees = centsToRupees(cents)
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees)
}

export function parseMoneyInput(value: string): number {
  const cleaned = value.replace(/[^0-9.]/g, '')
  const rupees = parseFloat(cleaned) || 0
  return rupeesToCents(rupees)
}