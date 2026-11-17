import type { IN8nService } from "./index";

export class N8nMockService implements IN8nService {
  async triggerTokenRefresh(
    serviceName: "moloni" | "sap",
  ): Promise<{ success: boolean; token?: string }> {
    return {
      success: true,
      token: `mock_refreshed_token_for_${serviceName}_${Date.now()}`,
    };
  }

  async triggerSubscriptionWebhook(
    orderId: string,
    payload: unknown,
  ): Promise<{ success: boolean }> {
    console.log(`[n8n Mock Webhook] Dispatched order ${orderId}:`, payload);
    return { success: true };
  }
}
