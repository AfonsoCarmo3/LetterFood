import type { ISapService } from "./index";
import type { SapBusinessPartnerPayload, SapProductItem } from "@/types";

export class SapMockService implements ISapService {
  private products: SapProductItem[] = [
    {
      Product: "PROD-PREMIUM",
      ProductDescription: "Subscrição LetterFood Premium Mensal",
      InventoryPrice: "10.00",
      Currency: "EUR",
      ProductType: "HAWA",
      Plant: "HD00",
    },
    {
      Product: "DISH-001",
      ProductDescription: "Francesinha Especial à Moda de Braga",
      InventoryPrice: "14.50",
      Currency: "EUR",
      ProductType: "HAWA",
      Plant: "HD00",
    },
    {
      Product: "DISH-002",
      ProductDescription: "Combinado de Sushi Tradicional (16 Peças)",
      InventoryPrice: "22.00",
      Currency: "EUR",
      ProductType: "HAWA",
      Plant: "HD00",
    },
    {
      Product: "DISH-003",
      ProductDescription: "Bacalhau à Narcisa Minhoto",
      InventoryPrice: "18.50",
      Currency: "EUR",
      ProductType: "HAWA",
      Plant: "HD00",
    },
  ];

  private customers: Map<string, SapBusinessPartnerPayload & { BusinessPartner: string }> = new Map(
    [
      [
        "272346543",
        {
          BusinessPartner: "BP10001",
          BusinessPartnerCategory: "1",
          BusinessPartnerFullName: "Afonso Carmo",
          SearchTerm1: "272346543",
          to_BusinessPartnerTax: {
            results: [{ BPTaxNumber: "272346543", BPTaxType: "PT1" }],
          },
          to_BusinessPartnerRole: {
            results: [{ BusinessPartnerRole: "FLCU01" }],
          },
        },
      ],
    ],
  );

  async getProducts(): Promise<SapProductItem[]> {
    return [...this.products];
  }

  async getCustomerByVat(vat: string): Promise<SapBusinessPartnerPayload | null> {
    const customer = this.customers.get(vat);
    return customer ? { ...customer } : null;
  }

  async createCustomer(
    data: SapBusinessPartnerPayload,
  ): Promise<{ success: boolean; sapId?: string; error?: string }> {
    const vat =
      data.SearchTerm1 || data.to_BusinessPartnerTax?.results[0]?.BPTaxNumber || "UNKNOWN";
    const sapId = `BP${10000 + this.customers.size + 1}`;

    const newPartner: SapBusinessPartnerPayload & { BusinessPartner: string } = {
      ...data,
      BusinessPartner: sapId,
    };

    this.customers.set(vat, newPartner);
    return { success: true, sapId };
  }
}
