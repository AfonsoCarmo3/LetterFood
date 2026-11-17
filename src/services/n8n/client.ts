import axios from "axios";
import { env } from "@/config/env";
import type { IN8nService } from "./index";

export class N8nClient implements IN8nService {
  async triggerTokenRefresh(
    serviceName: "moloni" | "sap",
  ): Promise<{ success: boolean; token?: string }> {
    if (!env.N8N_WEBHOOK_URL) {
      return { success: false };
    }
    try {
      const response = await axios.post(
        `${env.N8N_WEBHOOK_URL}/refresh-token`,
        { service: serviceName },
        { headers: { "X-N8N-API-KEY": env.N8N_API_KEY || "" }, timeout: 5000 },
      );
      return { success: true, token: response.data?.token };
    } catch {
      return { success: false };
    }
  }

  async triggerSubscriptionWebhook(
    orderId: string,
    payload: unknown,
  ): Promise<{ success: boolean }> {
    if (!env.N8N_WEBHOOK_URL) {
      return { success: false };
    }
    try {
      await axios.post(
        `${env.N8N_WEBHOOK_URL}/subscription-created`,
        { orderId, payload },
        { headers: { "X-N8N-API-KEY": env.N8N_API_KEY || "" }, timeout: 5000 },
      );
      return { success: true };
    } catch {
      return { success: false };
    }
  }
}
