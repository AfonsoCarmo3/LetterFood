import { SapMockService } from "@/services/sap/mock";
import { MoloniMockService } from "@/services/moloni/mock";
import { postJson, wait } from "@/services/http";
import {
  buildMoloniCustomerPayload,
  buildMoloniInvoiceReceiptPayload,
  buildSapBusinessPartnerPayload,
} from "./payloads";
import { PRO_PRICES } from "./pricing";
import type { CheckoutRequest, CheckoutResult, CheckoutStepId, CheckoutStepStatus } from "./types";

export * from "./types";
export * from "./pricing";
export * from "./payloads";

export type StepListener = (step: CheckoutStepId, status: CheckoutStepStatus) => void;

/**
 * Browser-side checkout for the Pro subscription.
 *
 * SAP and Moloni credentials must never reach the browser, so the real flow is:
 *   browser --POST /api/checkout/subscription (CheckoutRequest)--> Next.js route
 *   route   --> sapService.createCustomer(buildSapBusinessPartnerPayload(...))
 *           --> moloniService.createCustomer(buildMoloniCustomerPayload(...))
 *           --> moloniService.createInvoiceReceipt(buildMoloniInvoiceReceiptPayload(...))
 *           --> n8nService.triggerSubscriptionWebhook(orderId, ...)
 *   route   <-- CheckoutResult
 *
 * Until that route exists, mock mode (default) runs the same steps in the
 * browser against the existing SAP/Moloni mock services.
 * Set NEXT_PUBLIC_USE_MOCK_CHECKOUT=false to call the backend route.
 */
export interface ICheckoutService {
  purchaseSubscription(request: CheckoutRequest, onStep?: StepListener): Promise<CheckoutResult>;
}

export const CHECKOUT_ENDPOINT = "/api/checkout/subscription";

class MockCheckoutService implements ICheckoutService {
  private sap = new SapMockService();
  private moloni = new MoloniMockService();

  async purchaseSubscription(
    request: CheckoutRequest,
    onStep: StepListener = () => {},
  ): Promise<CheckoutResult> {
    const run = async <T>(step: CheckoutStepId, task: () => Promise<T>): Promise<T> => {
      onStep(step, "running");
      try {
        await wait(700);
        const result = await task();
        onStep(step, "done");
        return result;
      } catch (err) {
        onStep(step, "error");
        throw err;
      }
    };

    const sapId = await run("sap-customer", async () => {
      const existing = await this.sap.getCustomerByVat(request.customer.vat);
      if (existing?.BusinessPartner) return existing.BusinessPartner;
      const created = await this.sap.createCustomer(
        buildSapBusinessPartnerPayload(request.customer),
      );
      if (!created.success || !created.sapId) throw new Error(created.error ?? "Erro no SAP.");
      return created.sapId;
    });

    const moloniCustomerId = await run("moloni-customer", async () => {
      const existing = (await this.moloni.getCustomerByVat(request.customer.vat)) as {
        customer_id?: number;
      } | null;
      if (existing?.customer_id) return existing.customer_id;
      const created = await this.moloni.createCustomer(
        buildMoloniCustomerPayload(request.customer),
      );
      if (!created.success || !created.customerId) {
        throw new Error(created.error ?? "Erro ao criar cliente no Moloni.");
      }
      return created.customerId;
    });

    const invoice = await run("moloni-invoice", async () => {
      const result = await this.moloni.createInvoiceReceipt(
        buildMoloniInvoiceReceiptPayload(request, moloniCustomerId),
      );
      if (!result.success || !result.documentId) {
        throw new Error(result.error ?? "Erro ao emitir a fatura no Moloni.");
      }
      return { documentId: result.documentId, pdfUrl: result.pdfUrl };
    });

    await run("n8n-webhook", async () => undefined);

    return {
      orderId: `LF-${Date.now().toString(36).toUpperCase()}`,
      sapBusinessPartnerId: sapId,
      moloniCustomerId,
      moloniDocumentId: invoice.documentId,
      invoicePdfUrl: invoice.pdfUrl,
      amount: PRO_PRICES[request.billingCycle],
    };
  }
}

class ApiCheckoutService implements ICheckoutService {
  async purchaseSubscription(
    request: CheckoutRequest,
    onStep: StepListener = () => {},
  ): Promise<CheckoutResult> {
    // The server runs every step in one request, so progress is reported as a whole.
    const steps: CheckoutStepId[] = [
      "sap-customer",
      "moloni-customer",
      "moloni-invoice",
      "n8n-webhook",
    ];
    steps.forEach((step) => onStep(step, "running"));
    try {
      const result = await postJson<CheckoutResult>(CHECKOUT_ENDPOINT, request);
      steps.forEach((step) => onStep(step, "done"));
      return result;
    } catch (err) {
      steps.forEach((step) => onStep(step, "error"));
      throw err;
    }
  }
}

export const isCheckoutMocked = process.env.NEXT_PUBLIC_USE_MOCK_CHECKOUT !== "false";

export const checkoutService: ICheckoutService = isCheckoutMocked
  ? new MockCheckoutService()
  : new ApiCheckoutService();
