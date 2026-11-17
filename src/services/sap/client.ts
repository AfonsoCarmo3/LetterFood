import axios, { type AxiosInstance } from "axios";
import { env } from "@/config/env";
import type { ISapService } from "./index";
import type { SapBusinessPartnerPayload, SapProductItem } from "@/types";

export class SapClient implements ISapService {
  private api: AxiosInstance;
  private csrfToken: string | null = null;
  private sessionCookies: string[] = [];

  constructor() {
    const authBuffer = Buffer.from(`${env.SAP_USER}:${env.SAP_PASSWORD}`).toString("base64");

    this.api = axios.create({
      baseURL: env.SAP_SERVER_URL,
      timeout: 10000,
      headers: {
        Authorization: `Basic ${authBuffer}`,
        "sap-client": env.SAP_CLIENT,
        Accept: "application/json",
      },
    });
  }

  private async fetchCsrfToken(): Promise<{ token: string; cookies: string[] }> {
    const response = await this.api.get("/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/", {
      headers: {
        "X-CSRF-Token": "fetch",
      },
    });

    const token = (response.headers["x-csrf-token"] as string) || "";
    const cookiesHeader = response.headers["set-cookie"];
    const cookies = Array.isArray(cookiesHeader)
      ? cookiesHeader
      : cookiesHeader
        ? [cookiesHeader]
        : [];

    this.csrfToken = token;
    this.sessionCookies = cookies;

    return { token, cookies };
  }

  async getProducts(): Promise<SapProductItem[]> {
    try {
      const response = await this.api.get(
        "/sap/opu/odata/sap/UI_PRODUCTLIST/ProductList?$format=json&$top=20",
      );
      return response.data?.d?.results || [];
    } catch (err) {
      console.error("Error fetching products from SAP:", err);
      return [];
    }
  }

  async getCustomerByVat(vat: string): Promise<SapBusinessPartnerPayload | null> {
    try {
      const response = await this.api.get(
        `/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/I_BusinessPartner?$filter=SearchTerm1 eq '${vat}'&$format=json&$top=1`,
      );
      const results = response.data?.d?.results;
      if (results && results.length > 0) {
        return results[0];
      }
      return null;
    } catch {
      return null;
    }
  }

  async createCustomer(
    data: SapBusinessPartnerPayload,
  ): Promise<{ success: boolean; sapId?: string; error?: string }> {
    try {
      const { token, cookies } = await this.fetchCsrfToken();

      const response = await this.api.post(
        "/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/C_BusinessPartner",
        data,
        {
          headers: {
            "X-CSRF-Token": token,
            Cookie: cookies.join("; "),
            "Content-Type": "application/json",
          },
        },
      );

      const sapId = response.data?.d?.BusinessPartner;
      return { success: true, sapId };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro na comunicação SAP";
      return { success: false, error: message };
    }
  }
}
