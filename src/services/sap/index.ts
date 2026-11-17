import { env } from "@/config/env";
import type { SapBusinessPartnerPayload, SapProductItem } from "@/types";
import { SapClient } from "./client";
import { SapMockService } from "./mock";

export interface ISapService {
  getProducts(): Promise<SapProductItem[]>;
  getCustomerByVat(vat: string): Promise<SapBusinessPartnerPayload | null>;
  createCustomer(
    data: SapBusinessPartnerPayload,
  ): Promise<{ success: boolean; sapId?: string; error?: string }>;
}

export function getSapService(): ISapService {
  if (env.USE_MOCK_SAP) {
    return new SapMockService();
  }
  return new SapClient();
}

export const sapService = getSapService();
