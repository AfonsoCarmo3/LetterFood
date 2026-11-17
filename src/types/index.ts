/**
 * Core Domain Models for LetterFood Platform
 */

export type UserRole = "customer" | "admin" | "supplier";

export interface User {
  id: string;
  name: string;
  email: string;
  vat: string;
  role: UserRole;
  isPremium: boolean;
  avatarUrl?: string;
  sapId?: string;
  moloniId?: number;
  createdAt: string;
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  category: string;
  restaurant: string;
  location: string;
  price: number;
  imageUrl?: string;
  barcode?: string;
  averageRating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  dishId: string;
  dishName: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  content: string;
  imageUrl?: string;
  createdAt: string;
  likesCount: number;
}

export interface FoodList {
  id: string;
  userId: string;
  title: string;
  description: string;
  dishIds: string[];
  createdAt: string;
}

export interface OrderSubscription {
  id: string;
  userId: string;
  type: "premium_subscription" | "dish_order";
  amount: number;
  status: "pending" | "paid" | "failed";
  paymentMethod: "stripe" | "multibanco";
  moloniDocumentId?: number;
  invoicePdfUrl?: string;
  createdAt: string;
}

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
  payment_method: Array<{
    payment_method_id: number;
    value: number;
  }>;
}
