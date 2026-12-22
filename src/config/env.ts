import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3000),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),

  // Mocks (defaults to true for safe local development and offline testing)
  USE_MOCK_SAP: z
    .string()
    .optional()
    .transform((val) => (val === undefined ? true : val === "true" || val === "1"))
    .default(true),
  USE_MOCK_MOLONI: z
    .string()
    .optional()
    .transform((val) => (val === undefined ? true : val === "true" || val === "1"))
    .default(true),

  // SAP
  SAP_SERVER_URL: z.string().url().default("https://s20.gb.ucc.cit.tum.de"),
  SAP_CLIENT: z.string().default("305"),
  SAP_USER: z.string().default("LEARN-000"),
  SAP_PASSWORD: z.string().default("password"),

  // Moloni
  MOLONI_API_URL: z.string().url().default("https://api.moloni.pt/v1"),
  MOLONI_CLIENT_ID: z.string().default("client_id"),
  MOLONI_CLIENT_SECRET: z.string().default("client_secret"),
  MOLONI_USERNAME: z.string().default("user@example.com"),
  MOLONI_PASSWORD: z.string().default("password"),
  MOLONI_COMPANY_ID: z.coerce.number().default(0),
  // IDs obtained from the Moloni API (see docs/INTEGRACOES.md, section 2.4). 0 = not configured yet.
  MOLONI_DOCUMENT_SET_ID: z.coerce.number().default(0),
  MOLONI_PRODUCT_ID: z.coerce.number().default(0),
  MOLONI_TAX_ID: z.coerce.number().default(0),
  MOLONI_PAYMENT_METHOD_ID: z.coerce.number().default(0),
  MOLONI_MATURITY_DATE_ID: z.coerce.number().default(0),
  MOLONI_LANGUAGE_ID: z.coerce.number().default(0),
  // 0 = draft (default, safe for tests), 1 = closed/issued document.
  MOLONI_DOCUMENT_STATUS: z.coerce.number().int().min(0).max(1).default(0),

  // n8n
  N8N_WEBHOOK_URL: z.string().url().optional(),
  N8N_API_KEY: z.string().optional(),

  // JWT Secret
  JWT_SECRET: z.string().min(16).default("letterfood_dev_jwt_secret_min_16_chars"),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error("❌ Invalid environment variables:", result.error.format());
    throw new Error("Invalid environment variables. Check .env.local file.");
  }

  return result.data;
}

export const env = validateEnv();
