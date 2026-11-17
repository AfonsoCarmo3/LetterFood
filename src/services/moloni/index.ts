import { env } from "@/config/env";
import type { MoloniCustomerPayload, MoloniInvoiceReceiptPayload } from "@/types";
import { MoloniClient } from "./client";
import { MoloniMockService } from "./mock";

export interface IMoloniService {
  getCustomerByVat(vat: string): Promise<MoloniCustomerPayload | null>;
  createCustomer(
    data: MoloniCustomerPayload,
  ): Promise<{ success: boolean; customerId?: number; error?: string }>;
  createInvoiceReceipt(
    data: MoloniInvoiceReceiptPayload,
  ): Promise<{ success: boolean; documentId?: number; pdfUrl?: string; error?: string }>;
  getInvoicePdf(documentId: number): Promise<string | null>;
}

export function getMoloniService(): IMoloniService {
  if (env.USE_MOCK_MOLONI) {
    return new MoloniMockService();
  }
  return new MoloniClient();
}

export const moloniService = getMoloniService();
