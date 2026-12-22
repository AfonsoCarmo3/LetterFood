/**
 * SAP OData Integration Types
 */
export interface SapBusinessPartnerPayload {
  BusinessPartner?: string;
  BusinessPartnerCategory: "1" | "2"; // 1: Person, 2: Organization
  BusinessPartnerFullName: string;
  SearchTerm1?: string;
  SearchTerm2?: string;
  to_BusinessPartnerAddress?: {
    results: Array<{
      Country: string;
      StreetName: string;
      HouseNumber?: string;
      CityName: string;
      PostalCode: string;
    }>;
  };
  to_BusinessPartnerTax?: {
    results: Array<{
      BPTaxNumber: string;
      BPTaxType: string;
    }>;
  };
  to_BusinessPartnerRole?: {
    results: Array<{
      BusinessPartnerRole: "FLCU01" | "BBP000"; // FLCU01 = Customer, BBP000 = Supplier
    }>;
  };
}

export interface SapProductItem {
  Product: string;
  ProductDescription: string;
  InventoryPrice: string;
  Currency: string;
  ProductType?: string;
  Plant?: string;
}

/**
 * Moloni REST Integration Types
 */
export interface MoloniCustomerPayload {
  company_id: number;
  name: string;
  vat: string;
  address: string;
  city: string;
  zip_code: string;
  country_id: number;
  email?: string;
  phone?: string;
  /** Customer code (Moloni requires it; filled by the server with customers/getNextNumber). */
  number?: string;
  language_id?: number;
  maturity_date_id?: number;
  payment_method_id?: number;
  salesman_id?: number;
  payment_day?: number;
  discount?: number;
  credit_limit?: number;
  delivery_method_id?: number;
}

export interface MoloniInvoiceReceiptPayload {
  company_id: number;
  customer_id: number;
  document_set_id: number;
  date: string;
  expiration_date: string;
  products: Array<{
    product_id: number;
    name: string;
    qty: number;
    price: number;
    exemption_reason?: string;
    taxes: Array<{
      tax_id: number;
      value: number;
    }>;
  }>;
  /** 0 = draft, 1 = closed. Filled by the server (MOLONI_DOCUMENT_STATUS). */
  status?: number;
  maturity_date_id?: number;
  payments: Array<{
    payment_method_id: number;
    date: string;
    value: number;
  }>;
}
