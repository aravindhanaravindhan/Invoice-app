import { useMemo } from 'react'

export const useInvoiceTotals = (lineItems) =>
  useMemo(() => {
    const result = lineItems.reduce(
      (acc, item) => {
        const qty = parseFloat(item.qty) || 0
        const rate = parseFloat(item.rate) || 0
        const igst = parseFloat(item.igst) || 0
        const cess = parseFloat(item.cess) || 0
        acc.subtotal += qty * rate
        acc.igstTotal += igst
        acc.cessTotal += cess
        return acc
      },
      { subtotal: 0, igstTotal: 0, cessTotal: 0 },
    )

    return { ...result, grandTotal: result.subtotal + result.igstTotal + result.cessTotal }
  }, [lineItems])


