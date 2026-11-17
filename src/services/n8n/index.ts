import { env } from "@/config/env";
import { N8nClient } from "./client";
import { N8nMockService } from "./mock";

export interface IN8nService {
  triggerTokenRefresh(serviceName: "moloni" | "sap"): Promise<{ success: boolean; token?: string }>;
  triggerSubscriptionWebhook(orderId: string, payload: unknown): Promise<{ success: boolean }>;
}

export function getN8nService(): IN8nService {
  if (env.USE_MOCK_SAP || env.USE_MOCK_MOLONI || !env.N8N_WEBHOOK_URL) {
    return new N8nMockService();
  }
  return new N8nClient();
}

export const n8nService = getN8nService();
