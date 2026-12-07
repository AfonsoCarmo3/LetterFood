import { SapMockService } from "@/services/sap/mock";
import { MoloniMockService } from "@/services/moloni/mock";
import { postJson, wait } from "@/services/http";
import { runCheckout, type StepListener } from "./flow";
import type { CheckoutRequest, CheckoutResult, CheckoutStepId } from "./types";

export * from "./types";
export * from "./pricing";
export * from "./payloads";
export type { StepListener } from "./flow";

/**
 * Browser-side checkout for the Pro subscription.
 *
 * SAP and Moloni credentials never reach the browser:
 *   browser --POST /api/checkout/subscription (CheckoutRequest)--> Next.js route
 *   route   --> runCheckout(): SAP Business Partner, Moloni customer + invoice, n8n
 *   route   <-- CheckoutResult
 *
 * Mock mode (default) runs the same flow in the browser against the SAP/Moloni
 * mock services. Set NEXT_PUBLIC_USE_MOCK_CHECKOUT=false to call the backend route.
 */
export interface ICheckoutService {
  purchaseSubscription(request: CheckoutRequest, onStep?: StepListener): Promise<CheckoutResult>;
}

export const CHECKOUT_ENDPOINT = "/api/checkout/subscription";

class MockCheckoutService implements ICheckoutService {
  private deps = {
    sap: new SapMockService(),
    moloni: new MoloniMockService(),
    activateSubscription: async () => undefined,
    stepDelay: () => wait(700),
  };

  purchaseSubscription(request: CheckoutRequest, onStep?: StepListener): Promise<CheckoutResult> {
    return runCheckout(this.deps, request, onStep);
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
