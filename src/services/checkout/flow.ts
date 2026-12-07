import type { ISapService } from "@/services/sap";
import type { IMoloniService } from "@/services/moloni";
import {
  buildMoloniCustomerPayload,
  buildMoloniInvoiceReceiptPayload,
  buildSapBusinessPartnerPayload,
} from "./payloads";
import { PRO_PRICES } from "./pricing";
import type { CheckoutRequest, CheckoutResult, CheckoutStepId, CheckoutStepStatus } from "./types";

export type StepListener = (step: CheckoutStepId, status: CheckoutStepStatus) => void;

export interface CheckoutDependencies {
  sap: Pick<ISapService, "getCustomerByVat" | "createCustomer">;
  moloni: Pick<IMoloniService, "getCustomerByVat" | "createCustomer" | "createInvoiceReceipt">;
  /** Final step: tells n8n the subscription was paid (no-op in the browser mock). */
  activateSubscription: (result: CheckoutResult) => Promise<void>;
  /** Optional pause per step so the mock feels like a network call. */
  stepDelay?: () => Promise<void>;
}

/**
 * The Pro purchase flow, shared by the browser mock and the server route:
 * SAP Business Partner -> Moloni customer -> Moloni invoice-receipt -> n8n.
 * Existing customers (same NIF) are reused instead of duplicated.
 */
export async function runCheckout(
  deps: CheckoutDependencies,
  request: CheckoutRequest,
  onStep: StepListener = () => {},
): Promise<CheckoutResult> {
  const run = async <T>(step: CheckoutStepId, task: () => Promise<T>): Promise<T> => {
    onStep(step, "running");
    try {
      await deps.stepDelay?.();
      const result = await task();
      onStep(step, "done");
      return result;
    } catch (err) {
      onStep(step, "error");
      throw err;
    }
  };

  const sapBusinessPartnerId = await run("sap-customer", async () => {
    const existing = await deps.sap.getCustomerByVat(request.customer.vat);
    if (existing?.BusinessPartner) return existing.BusinessPartner;
    const created = await deps.sap.createCustomer(buildSapBusinessPartnerPayload(request.customer));
    if (!created.success || !created.sapId) {
      throw new Error(created.error ?? "Erro ao registar o cliente no SAP.");
    }
    return created.sapId;
  });

  const moloniCustomerId = await run("moloni-customer", async () => {
    const existing = (await deps.moloni.getCustomerByVat(request.customer.vat)) as {
      customer_id?: number;
    } | null;
    if (existing?.customer_id) return existing.customer_id;
    const created = await deps.moloni.createCustomer(buildMoloniCustomerPayload(request.customer));
    if (!created.success || !created.customerId) {
      throw new Error(created.error ?? "Erro ao criar o cliente no Moloni.");
    }
    return created.customerId;
  });

  const invoice = await run("moloni-invoice", async () => {
    const created = await deps.moloni.createInvoiceReceipt(
      buildMoloniInvoiceReceiptPayload(request, moloniCustomerId),
    );
    if (!created.success || !created.documentId) {
      throw new Error(created.error ?? "Erro ao emitir a fatura no Moloni.");
    }
    return { documentId: created.documentId, pdfUrl: created.pdfUrl };
  });

  const result: CheckoutResult = {
    orderId: `LF-${Date.now().toString(36).toUpperCase()}`,
    sapBusinessPartnerId,
    moloniCustomerId,
    moloniDocumentId: invoice.documentId,
    invoicePdfUrl: invoice.pdfUrl,
    amount: PRO_PRICES[request.billingCycle],
  };

  await run("n8n-webhook", () => deps.activateSubscription(result));
  return result;
}
