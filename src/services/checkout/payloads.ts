import type {
  MoloniCustomerPayload,
  MoloniInvoiceReceiptPayload,
  SapBusinessPartnerPayload,
} from "@/types";
import { PRO_PRICES, VAT_RATE, splitVat } from "./pricing";
import type { CheckoutRequest, CheckoutCustomer } from "./types";

/**
 * Pure mappers from the checkout form to the SAP / Moloni request bodies.
 * The backend route handler can reuse them as-is; IDs that only the server
 * knows (company_id, document_set_id, product_id, tax_id, payment_method_id)
 * are placeholders the server must overwrite with values from its config (see MoloniClient).
 */

/** Moloni country id for Portugal. */
const MOLONI_COUNTRY_PORTUGAL = 1;

export function buildSapBusinessPartnerPayload(
  customer: CheckoutCustomer,
): SapBusinessPartnerPayload {
  return {
    BusinessPartnerCategory: "1", // Person
    BusinessPartnerFullName: customer.name,
    SearchTerm1: customer.vat,
    to_BusinessPartnerAddress: {
      results: [
        {
          Country: "PT",
          StreetName: customer.address,
          CityName: customer.city,
          PostalCode: customer.zipCode,
        },
      ],
    },
    to_BusinessPartnerTax: { results: [{ BPTaxNumber: customer.vat, BPTaxType: "PT1" }] },
    to_BusinessPartnerRole: { results: [{ BusinessPartnerRole: "FLCU01" }] }, // Customer
  };
}

export function buildMoloniCustomerPayload(customer: CheckoutCustomer): MoloniCustomerPayload {
  return {
    company_id: 0, // set by the server (MOLONI_COMPANY_ID)
    name: customer.name,
    vat: customer.vat,
    email: customer.email,
    phone: customer.phone,
    address: customer.address,
    city: customer.city,
    zip_code: customer.zipCode,
    country_id: MOLONI_COUNTRY_PORTUGAL,
  };
}

export function buildMoloniInvoiceReceiptPayload(
  request: CheckoutRequest,
  moloniCustomerId: number,
  today: Date = new Date(),
): MoloniInvoiceReceiptPayload {
  const gross = PRO_PRICES[request.billingCycle];
  const { net } = splitVat(gross);
  const date = today.toISOString().slice(0, 10);
  const label = request.billingCycle === "yearly" ? "anual" : "mensal";

  return {
    company_id: 0, // set by the server
    customer_id: moloniCustomerId,
    document_set_id: 0, // set by the server (invoice-receipt series)
    date,
    expiration_date: date,
    products: [
      {
        product_id: 0, // set by the server (Moloni product "LetterFood Pro")
        name: `Subscrição LetterFood Pro (${label})`,
        qty: 1,
        price: net,
        taxes: [{ tax_id: 0, value: VAT_RATE }], // tax_id set by the server
      },
    ],
    payments: [{ payment_method_id: 0, date, value: gross }], // id set by the server
  };
}
