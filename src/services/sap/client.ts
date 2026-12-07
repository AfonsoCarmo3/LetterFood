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

  private async fetchCsrfToken(): Promise<{ token: string; cookie: string }> {
    const response = await this.api.get("/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/", {
      headers: {
        "X-CSRF-Token": "fetch",
      },
    });

    const token = (response.headers["x-csrf-token"] as string) || "";
    const setCookie = response.headers["set-cookie"];
    const rawCookies = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
    // Só name=value; os atributos (Path, HttpOnly, ...) não podem ir no header Cookie.
    const cookies = rawCookies.map((c) => c.split(";")[0].trim());

    this.csrfToken = token;
    this.sessionCookies = cookies;

    return { token, cookie: cookies.join("; ") };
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
      const safeVat = vat.replace(/'/g, "''");
      const response = await this.api.get(
        "/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV/I_BusinessPartner",
        {
          params: { $filter: `SearchTerm1 eq '${safeVat}'`, $format: "json", $top: 1 },
        },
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

  /**
   * Fluxo draft do MD_BUSINESSPARTNER_SRV:
   * 1) POST C_BusinessPartner (rascunho + papel FLCU01 em deep insert)
   * 2) C_BusinessPartnerPreparation
   * 3) C_BusinessPartnerActivation -> devolve o BusinessPartner definitivo
   * Todos com o mesmo token CSRF e cookies de sessão.
   */
  async createCustomer(
    data: SapBusinessPartnerPayload,
  ): Promise<{ success: boolean; sapId?: string; error?: string }> {
    const base = "/sap/opu/odata/sap/MD_BUSINESSPARTNER_SRV";
    try {
      const { token, cookie } = await this.fetchCsrfToken();
      const headers = {
        "X-CSRF-Token": token,
        Cookie: cookie,
        "Content-Type": "application/json",
      };

      const body = {
        ...data,
        to_BusinessPartnerRole: [{ BusinessPartnerRole: "FLCU01" }],
      };
      const draft = await this.api.post(`${base}/C_BusinessPartner`, body, { headers });
      const draftUuid = draft.data?.d?.DraftUUID as string | undefined;
      if (!draftUuid) {
        return { success: false, error: "SAP não devolveu o DraftUUID do rascunho" };
      }

      const key = {
        BusinessPartner: "''",
        DraftUUID: `guid'${draftUuid}'`,
        IsActiveEntity: "false",
      };
      const query = Object.entries(key)
        .map(([k, v]) => `${k}=${v}`)
        .join("&");

      await this.api.post(`${base}/C_BusinessPartnerPreparation?${query}`, null, { headers });
      const activation = await this.api.post(`${base}/C_BusinessPartnerActivation?${query}`, null, {
        headers,
      });

      const result = activation.data?.d;
      const sapId = result?.BusinessPartner ?? result?.C_BusinessPartnerActivation?.BusinessPartner;
      if (!sapId) {
        return { success: false, error: "Ativação concluída sem número de Business Partner" };
      }
      return { success: true, sapId };
    } catch (err: unknown) {
      const sapMessage = (
        err as { response?: { data?: { error?: { message?: { value?: string } } } } }
      )?.response?.data?.error?.message?.value;
      const message =
        sapMessage ?? (err instanceof Error ? err.message : "Erro na comunicação SAP");
      return { success: false, error: message };
    }
  }
}
