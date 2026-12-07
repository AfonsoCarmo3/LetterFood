import { z } from "zod";
import { PT_POSTAL_CODE_REGEX, isValidPortugueseNif } from "@/lib/validation";

/** Billing data rules, shared by the checkout form (browser) and the API route (server). */
export const checkoutCustomerSchema = z.object({
  name: z.string().trim().min(2, "Indica o nome para a fatura."),
  email: z.string().trim().email("Email inválido."),
  vat: z.string().trim().refine(isValidPortugueseNif, "NIF português inválido."),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^(\+351\s?)?[239]\d{8}$/.test(v), "Telefone português inválido."),
  address: z.string().trim().min(3, "Indica a morada."),
  zipCode: z.string().trim().regex(PT_POSTAL_CODE_REGEX, "Formato 0000-000."),
  city: z.string().trim().min(2, "Indica a localidade."),
});

export const paymentMethodSchema = z.enum(["multibanco", "mbway", "card"]);

/** Body of POST /api/checkout/subscription. */
export const checkoutRequestSchema = z.object({
  plan: z.literal("pro"),
  billingCycle: z.enum(["monthly", "yearly"]),
  paymentMethod: paymentMethodSchema,
  customer: checkoutCustomerSchema,
});
