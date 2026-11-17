import axios, { type AxiosInstance } from "axios";
import { env } from "@/config/env";
import type { IMoloniService } from "./index";
import type { MoloniCustomerPayload, MoloniInvoiceReceiptPayload } from "@/types";

export class MoloniClient implements IMoloniService {
  private api: AxiosInstance;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor() {
    this.api = axios.create({
      baseURL: env.MOLONI_API_URL,
      timeout: 10000,
    });
  }

  private async getValidToken(): Promise<string> {
    const now = Date.now();
    if (this.accessToken && this.tokenExpiresAt > now + 60000) {
      return this.accessToken;
    }

    if (this.refreshToken && this.tokenExpiresAt <= now) {
      try {
        const refreshResponse = await this.api.get("/grant/", {
          params: {
            grant_type: "refresh_token",
            client_id: env.MOLONI_CLIENT_ID,
            client_secret: env.MOLONI_CLIENT_SECRET,
            refresh_token: this.refreshToken,
          },
        });

        this.accessToken = refreshResponse.data.access_token;
        this.refreshToken = refreshResponse.data.refresh_token;
        this.tokenExpiresAt = Date.now() + (refreshResponse.data.expires_in || 3600) * 1000;
        return this.accessToken!;
      } catch (err) {
        console.warn(
          "Moloni refresh token expired or failed. Falling back to password grant.",
          err,
        );
      }
    }

    const grantResponse = await this.api.get("/grant/", {
      params: {
        grant_type: "password",
        client_id: env.MOLONI_CLIENT_ID,
        client_secret: env.MOLONI_CLIENT_SECRET,
        username: env.MOLONI_USERNAME,
        password: env.MOLONI_PASSWORD,
      },
    });

    this.accessToken = grantResponse.data.access_token;
    this.refreshToken = grantResponse.data.refresh_token;
    this.tokenExpiresAt = Date.now() + (grantResponse.data.expires_in || 3600) * 1000;
    return this.accessToken!;
  }

  async getCustomerByVat(vat: string): Promise<MoloniCustomerPayload | null> {
    const token = await this.getValidToken();
    try {
      const response = await this.api.post(`/customers/getByVat/?access_token=${token}&json=true`, {
        company_id: env.MOLONI_COMPANY_ID,
        vat,
      });

      if (response.data && response.data.customer_id) {
        return response.data;
      }
      return null;
    } catch {
      return null;
    }
  }

  async createCustomer(
    data: MoloniCustomerPayload,
  ): Promise<{ success: boolean; customerId?: number; error?: string }> {
    const token = await this.getValidToken();
    try {
      const response = await this.api.post(`/customers/insert/?access_token=${token}&json=true`, {
        ...data,
        company_id: env.MOLONI_COMPANY_ID,
      });

      if (response.data && response.data.customer_id) {
        return { success: true, customerId: response.data.customer_id };
      }
      return {
        success: false,
        error: response.data?.error_description || "Falha ao criar cliente no Moloni.",
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      return { success: false, error: message };
    }
  }

  async createInvoiceReceipt(
    data: MoloniInvoiceReceiptPayload,
  ): Promise<{ success: boolean; documentId?: number; pdfUrl?: string; error?: string }> {
    const token = await this.getValidToken();
    try {
      const response = await this.api.post(
        `/invoiceReceipts/insert/?access_token=${token}&json=true`,
        {
          ...data,
          company_id: env.MOLONI_COMPANY_ID,
        },
      );

      if (response.data && response.data.document_id) {
        const documentId = response.data.document_id;
        const pdfUrl = await this.getInvoicePdf(documentId);
        return { success: true, documentId, pdfUrl: pdfUrl || undefined };
      }

      return {
        success: false,
        error: response.data?.error_description || "Erro ao emitir fatura no Moloni.",
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      return { success: false, error: message };
    }
  }

  async getInvoicePdf(documentId: number): Promise<string | null> {
    const token = await this.getValidToken();
    try {
      const response = await this.api.post(
        `/documents/getPDFLink/?access_token=${token}&json=true`,
        {
          company_id: env.MOLONI_COMPANY_ID,
          document_id: documentId,
        },
      );
      return response.data?.url || null;
    } catch {
      return null;
    }
  }
}
