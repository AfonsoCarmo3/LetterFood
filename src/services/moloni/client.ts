import axios, { type AxiosInstance } from "axios";
import { env } from "@/config/env";
import type { IMoloniService } from "./index";
import type { MoloniCustomerPayload, MoloniInvoiceReceiptPayload } from "@/types";

/** Moloni resource errors come back with HTTP 200 and `valid: 0`, so every response is checked. */
function moloniErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    if (typeof d.error_description === "string") return d.error_description;
    if (d.valid === 0 || d.valid === "0") {
      return `${fallback} (${JSON.stringify(d).slice(0, 300)})`;
    }
  }
  return fallback;
}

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
    const response = await this.api.post(
      `/customers/getByVat/?access_token=${token}&json=true&human_errors=true`,
      { company_id: env.MOLONI_COMPANY_ID, vat },
    );

    // The endpoint searches by VAT and may return a list: take the first match.
    const data = response.data;
    const found = Array.isArray(data) ? data[0] : data;
    return found && found.customer_id ? found : null;
  }

  /** Next free customer code (Moloni requires `number` on customers/insert). */
  private async getNextCustomerNumber(token: string): Promise<string> {
    const response = await this.api.post(
      `/customers/getNextNumber/?access_token=${token}&json=true&human_errors=true`,
      { company_id: env.MOLONI_COMPANY_ID },
    );
    const data = response.data;
    const number = typeof data === "string" ? data : data?.number;
    if (!number) {
      throw new Error(
        moloniErrorMessage(data, "Não foi possível obter o próximo número de cliente."),
      );
    }
    return String(number);
  }

  async createCustomer(
    data: MoloniCustomerPayload,
  ): Promise<{ success: boolean; customerId?: number; error?: string }> {
    const token = await this.getValidToken();
    try {
      const response = await this.api.post(
        `/customers/insert/?access_token=${token}&json=true&human_errors=true`,
        {
          ...data,
          company_id: env.MOLONI_COMPANY_ID,
          number: data.number ?? (await this.getNextCustomerNumber(token)),
          language_id: data.language_id || env.MOLONI_LANGUAGE_ID,
          maturity_date_id: data.maturity_date_id || env.MOLONI_MATURITY_DATE_ID,
          payment_method_id: data.payment_method_id || env.MOLONI_PAYMENT_METHOD_ID,
          // Required by customers/insert; neutral defaults.
          salesman_id: data.salesman_id ?? 0,
          payment_day: data.payment_day ?? 0,
          discount: data.discount ?? 0,
          credit_limit: data.credit_limit ?? 0,
          delivery_method_id: data.delivery_method_id ?? 0,
        },
      );

      if (response.data && response.data.customer_id) {
        return { success: true, customerId: response.data.customer_id };
      }
      return {
        success: false,
        error: moloniErrorMessage(response.data, "Falha ao criar cliente no Moloni."),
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
      // The mappers leave the Moloni IDs at 0; they come from the server config.
      const body: MoloniInvoiceReceiptPayload = {
        ...data,
        company_id: env.MOLONI_COMPANY_ID,
        document_set_id: data.document_set_id || env.MOLONI_DOCUMENT_SET_ID,
        status: env.MOLONI_DOCUMENT_STATUS,
        maturity_date_id: data.maturity_date_id || env.MOLONI_MATURITY_DATE_ID,
        products: data.products.map((p) => ({
          ...p,
          product_id: p.product_id || env.MOLONI_PRODUCT_ID,
          taxes: p.taxes.map((t) => ({ ...t, tax_id: t.tax_id || env.MOLONI_TAX_ID })),
        })),
        payments: data.payments.map((pay) => ({
          ...pay,
          payment_method_id: pay.payment_method_id || env.MOLONI_PAYMENT_METHOD_ID,
        })),
      };

      const response = await this.api.post(
        `/invoiceReceipts/insert/?access_token=${token}&json=true&human_errors=true`,
        body,
      );

      if (response.data && response.data.document_id) {
        const documentId = response.data.document_id;
        // Only closed documents have a PDF; drafts (status 0) skip the request.
        const pdfUrl =
          env.MOLONI_DOCUMENT_STATUS === 1 ? await this.getInvoicePdf(documentId) : null;
        return { success: true, documentId, pdfUrl: pdfUrl || undefined };
      }

      return {
        success: false,
        error: moloniErrorMessage(response.data, "Erro ao emitir fatura no Moloni."),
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
