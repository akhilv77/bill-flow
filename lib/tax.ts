import { centsToRupees, rupeesToCents } from './money'

export interface TaxCalculation {
  subtotal: number // in cents
  gstAmount: number // in cents
  otherTaxes: number // in cents
  total: number // in cents
}

export function calculateGST(amountInCents: number, gstRate: number): number {
  const amount = centsToRupees(amountInCents)
  const gstAmount = (amount * gstRate) / 100
  return rupeesToCents(gstAmount)
}

export function calculateItemTotal(
  quantity: number,
  pricePerUnitInCents: number,
  gstRate: number
): {
  subtotal: number
  gstAmount: number
  total: number
} {
  const subtotal = quantity * pricePerUnitInCents
  const gstAmount = calculateGST(subtotal, gstRate)
  const total = subtotal + gstAmount

  return {
    subtotal,
    gstAmount,
    total,
  }
}

export function calculateOrderTotals(
  items: Array<{
    quantity: number
    priceInCents: number
    gstRate: number
  }>,
  discountInCents: number = 0,
  additionalTaxRate: number = 0
): TaxCalculation {
  let subtotal = 0
  let gstAmount = 0

  items.forEach((item) => {
    const itemSubtotal = item.quantity * item.priceInCents
    const itemGst = calculateGST(itemSubtotal, item.gstRate)
    
    subtotal += itemSubtotal
    gstAmount += itemGst
  })

  // Apply discount to subtotal
  const discountedSubtotal = Math.max(0, subtotal - discountInCents)
  
  // Recalculate GST on discounted amount
  const discountRatio = discountedSubtotal / subtotal
  const adjustedGstAmount = Math.round(gstAmount * discountRatio)

  // Calculate other taxes on the discounted subtotal + GST
  const taxableAmount = discountedSubtotal + adjustedGstAmount
  const otherTaxes = calculateGST(taxableAmount, additionalTaxRate)

  const total = discountedSubtotal + adjustedGstAmount + otherTaxes

  return {
    subtotal: discountedSubtotal,
    gstAmount: adjustedGstAmount,
    otherTaxes,
    total,
  }
}