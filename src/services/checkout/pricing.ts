import type { BillingCycle } from "./types";

/** Pro plan prices in EUR, VAT included (10 €/month, as in the MA1 report). Yearly = 10 months (2 free). */
export const PRO_PRICES: Record<BillingCycle, number> = {
  monthly: 10,
  yearly: 100,
};

/** Portuguese standard VAT rate (%) applied to the subscription. */
export const VAT_RATE = 23;

export function formatEuro(value: number): string {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(value);
}

/** Splits a VAT-inclusive price into net value and VAT, rounded to cents. */
export function splitVat(grossPrice: number): { net: number; vat: number } {
  const net = Math.round((grossPrice / (1 + VAT_RATE / 100)) * 100) / 100;
  return { net, vat: Math.round((grossPrice - net) * 100) / 100 };
}
