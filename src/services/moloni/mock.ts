import type { IMoloniService } from "./index";
import type { MoloniCustomerPayload, MoloniInvoiceReceiptPayload } from "@/types";

export class MoloniMockService implements IMoloniService {
  private customers: Map<string, MoloniCustomerPayload & { customer_id: number }> = new Map([
    [
      "272346543",
      {
        customer_id: 1001,
        company_id: 12345,
        name: "Afonso Carmo",
        vat: "272346543",
        email: "afonso@letterfood.pt",
        address: "Rua do Ouro, 12",
        city: "Braga",
        zip_code: "4700-001",
        country_id: 1,
      },
    ],
  ]);

  private invoices: Map<number, { documentId: number; pdfUrl: string; grossValue: number }> =
    new Map();

  async getCustomerByVat(vat: string): Promise<MoloniCustomerPayload | null> {
    const customer = this.customers.get(vat);
    return customer ? { ...customer } : null;
  }

  async createCustomer(
    data: MoloniCustomerPayload,
  ): Promise<{ success: boolean; customerId?: number; error?: string }> {
    const newId = 1000 + this.customers.size + 1;
    this.customers.set(data.vat, { ...data, customer_id: newId });
    return { success: true, customerId: newId };
  }

  async createInvoiceReceipt(
    data: MoloniInvoiceReceiptPayload,
  ): Promise<{ success: boolean; documentId?: number; pdfUrl?: string; error?: string }> {
    const documentId = 5000 + this.invoices.size + 1;
    const totalAmount = data.products.reduce((acc, p) => acc + p.qty * p.price, 0);
    const pdfUrl = `https://mock.moloni.pt/download/invoice-${documentId}.pdf`;

    this.invoices.set(documentId, {
      documentId,
      pdfUrl,
      grossValue: totalAmount,
    });

    return {
      success: true,
      documentId,
      pdfUrl,
    };
  }

  async getInvoicePdf(documentId: number): Promise<string | null> {
    const invoice = this.invoices.get(documentId);
    return invoice ? invoice.pdfUrl : `https://mock.moloni.pt/download/invoice-${documentId}.pdf`;
  }
}
