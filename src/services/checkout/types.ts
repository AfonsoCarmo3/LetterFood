import type { PlanTier } from "@/context/LetterFoodContext";

export type PaymentMethod = "multibanco" | "mbway" | "card";
export type BillingCycle = "monthly" | "yearly";

/** Billing data collected by the Pro checkout form. */
export interface CheckoutCustomer {
  name: string;
  email: string;
  vat: string; // Portuguese NIF
  address: string;
  zipCode: string; // 0000-000
  city: string;
  phone?: string;
}

/** What the browser sends to the backend: POST /api/checkout/subscription */
export interface CheckoutRequest {
  plan: PlanTier;
  billingCycle: BillingCycle;
  paymentMethod: PaymentMethod;
  customer: CheckoutCustomer;
}

/** What the backend answers once SAP + Moloni are done. */
export interface CheckoutResult {
  orderId: string;
  sapBusinessPartnerId: string;
  moloniCustomerId: number;
  moloniDocumentId: number;
  invoicePdfUrl?: string;
  amount: number;
}

/** The integration steps shown to the user while the purchase is processed. */
export type CheckoutStepId = "sap-customer" | "moloni-customer" | "moloni-invoice" | "n8n-webhook";
export type CheckoutStepStatus = "pending" | "running" | "done" | "error";

export const CHECKOUT_STEPS: { id: CheckoutStepId; label: string }[] = [
  { id: "sap-customer", label: "Registar cliente no SAP (Business Partner)" },
  { id: "moloni-customer", label: "Registar cliente no Moloni" },
  { id: "moloni-invoice", label: "Emitir fatura-recibo no Moloni" },
  { id: "n8n-webhook", label: "Ativar subscrição (n8n)" },
];
