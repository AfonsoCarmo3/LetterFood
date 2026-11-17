import { NextResponse } from "next/server";
import { env } from "@/config/env";
import { sapService } from "@/services/sap";
import { moloniService } from "@/services/moloni";

export async function GET() {
  try {
    const sapProducts = await sapService.getProducts();
    const moloniCustomer = await moloniService.getCustomerByVat("272346543");

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      integrations: {
        sap: {
          mode: env.USE_MOCK_SAP ? "mock" : "live",
          status: "connected",
          availableProducts: sapProducts.length,
        },
        moloni: {
          mode: env.USE_MOCK_MOLONI ? "mock" : "live",
          status: "connected",
          testCustomerFound: !!moloniCustomer,
        },
        n8n: {
          mode: env.N8N_WEBHOOK_URL ? "configured" : "mock",
          status: "ready",
        },
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      {
        status: "error",
        error: message,
      },
      { status: 500 },
    );
  }
}
