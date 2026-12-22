import { describe, it, expect } from "vitest";
import { sapService } from "@/services/sap";
import { moloniService } from "@/services/moloni";
import { n8nService } from "@/services/n8n";

describe("Integration Services Layer (Mock & Factory Validation)", () => {
  describe("SAP S/4HANA Service", () => {
    it("retrieves catalog products successfully", async () => {
      const products = await sapService.getProducts();
      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBeGreaterThan(0);
      expect(products[0]).toHaveProperty("Product");
      expect(products[0]).toHaveProperty("InventoryPrice");
    });

    it("creates a new Business Partner customer draft", async () => {
      const result = await sapService.createCustomer({
        BusinessPartnerCategory: "1",
        BusinessPartnerFullName: "Mariana Esteves",
        SearchTerm1: "111222333",
        to_BusinessPartnerRole: {
          results: [{ BusinessPartnerRole: "FLCU01" }],
        },
      });

      expect(result.success).toBe(true);
      expect(result.sapId).toBeDefined();
    });

    it("retrieves an existing customer by VAT", async () => {
      const customer = await sapService.getCustomerByVat("272346543");
      expect(customer).toBeDefined();
      expect(customer?.BusinessPartnerFullName).toBe("Afonso Carmo");
    });
  });

  describe("Moloni Service", () => {
    it("retrieves customer by VAT", async () => {
      const customer = await moloniService.getCustomerByVat("272346543");
      expect(customer).toBeDefined();
      expect(customer?.name).toBe("Afonso Carmo");
    });

    it("creates a new customer", async () => {
      const result = await moloniService.createCustomer({
        company_id: 12345,
        name: "Guilherme Almeida",
        vat: "999888777",
        address: "Campus de Azurém",
        city: "Guimarães",
        zip_code: "4800-058",
        country_id: 1,
      });

      expect(result.success).toBe(true);
      expect(result.customerId).toBeDefined();
    });

    it("issues an invoice-receipt with PDF download link", async () => {
      const invoice = await moloniService.createInvoiceReceipt({
        company_id: 12345,
        customer_id: 1001,
        document_set_id: 1,
        date: "2026-11-17",
        expiration_date: "2026-11-17",
        products: [
          {
            product_id: 50,
            name: "Subscrição LetterFood Premium Mensal",
            qty: 1,
            price: 10.0,
            taxes: [{ tax_id: 1, value: 23.0 }],
          },
        ],
        payments: [{ payment_method_id: 1, date: "2026-11-17", value: 10.0 }],
      });

      expect(invoice.success).toBe(true);
      expect(invoice.documentId).toBeDefined();
      expect(invoice.pdfUrl).toContain("mock.moloni.pt");
    });
  });

  describe("n8n Automation Service", () => {
    it("triggers token refresh workflow", async () => {
      const result = await n8nService.triggerTokenRefresh("moloni");
      expect(result.success).toBe(true);
      expect(result.token).toBeDefined();
    });

    it("dispatches subscription webhook", async () => {
      const result = await n8nService.triggerSubscriptionWebhook("order_999", { plan: "premium" });
      expect(result.success).toBe(true);
    });
  });
});
