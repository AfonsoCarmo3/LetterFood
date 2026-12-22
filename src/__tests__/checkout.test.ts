import { describe, it, expect, vi } from "vitest";
import {
  PRO_PRICES,
  buildMoloniCustomerPayload,
  buildMoloniInvoiceReceiptPayload,
  buildSapBusinessPartnerPayload,
  checkoutService,
  splitVat,
  type CheckoutRequest,
} from "@/services/checkout";
import { isValidPortugueseNif } from "@/lib/validation";

const request: CheckoutRequest = {
  plan: "pro",
  billingCycle: "monthly",
  paymentMethod: "mbway",
  customer: {
    name: "Maria Silva",
    email: "maria@example.pt",
    vat: "123456789",
    address: "Rua Nova 1",
    zipCode: "4700-001",
    city: "Braga",
  },
};

describe("Pro checkout (SAP + Moloni ready)", () => {
  it("uses a valid NIF in the fixture", () => {
    expect(isValidPortugueseNif(request.customer.vat)).toBe(true);
  });

  it("splits the VAT-inclusive price into net + 23% VAT", () => {
    const { net, vat } = splitVat(PRO_PRICES.monthly);
    expect(net).toBe(8.13);
    expect(Math.round((net + vat) * 100) / 100).toBe(PRO_PRICES.monthly);
  });

  it("maps the customer to a SAP Business Partner (customer role, NIF as search term)", () => {
    const payload = buildSapBusinessPartnerPayload(request.customer);
    expect(payload.BusinessPartnerFullName).toBe("Maria Silva");
    expect(payload.SearchTerm1).toBe("123456789");
    expect(payload.to_BusinessPartnerRole?.results[0].BusinessPartnerRole).toBe("FLCU01");
    expect(payload.to_BusinessPartnerAddress?.results[0]).toMatchObject({
      Country: "PT",
      PostalCode: "4700-001",
      CityName: "Braga",
    });
  });

  it("maps the customer and the invoice-receipt to Moloni payloads", () => {
    const customer = buildMoloniCustomerPayload(request.customer);
    expect(customer).toMatchObject({ vat: "123456789", zip_code: "4700-001", country_id: 1 });

    const invoice = buildMoloniInvoiceReceiptPayload(request, 1234, new Date("2026-12-05"));
    expect(invoice.customer_id).toBe(1234);
    expect(invoice.date).toBe("2026-12-05");
    expect(invoice.products[0]).toMatchObject({ qty: 1, price: 8.13 });
    expect(invoice.products[0].taxes[0].value).toBe(23);
    expect(invoice.payments[0].value).toBe(PRO_PRICES.monthly);
    expect(invoice.payments[0].date).toBe("2026-12-05");
  });

  it("runs every integration step in mock mode and returns the SAP/Moloni ids", async () => {
    vi.useFakeTimers();
    const onStep = vi.fn();
    const promise = checkoutService.purchaseSubscription(request, onStep);
    await vi.runAllTimersAsync();
    const result = await promise;
    vi.useRealTimers();

    expect(result.sapBusinessPartnerId).toMatch(/^BP\d+$/);
    expect(result.moloniCustomerId).toBeGreaterThan(0);
    expect(result.moloniDocumentId).toBeGreaterThan(0);
    expect(result.amount).toBe(PRO_PRICES.monthly);
    for (const step of ["sap-customer", "moloni-customer", "moloni-invoice", "n8n-webhook"]) {
      expect(onStep).toHaveBeenCalledWith(step, "done");
    }
  });
});

describe("POST /api/checkout/subscription (server route)", () => {
  const post = async (body: unknown) => {
    const { POST } = await import("@/app/api/checkout/subscription/route");
    return POST(
      new Request("http://localhost/api/checkout/subscription", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    );
  };

  it("runs SAP, Moloni and n8n on the server and returns the ids", async () => {
    const response = await post(request);
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.sapBusinessPartnerId).toMatch(/^BP\d+$/);
    expect(result.moloniDocumentId).toBeGreaterThan(0);
    expect(result.amount).toBe(PRO_PRICES.monthly);
  });

  it("rejects an invalid NIF with 400 before calling SAP", async () => {
    const response = await post({ ...request, customer: { ...request.customer, vat: "123" } });
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe("NIF português inválido.");
  });
});
