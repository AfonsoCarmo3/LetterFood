import { NextResponse } from "next/server";
import { sapService } from "@/services/sap";
import { moloniService } from "@/services/moloni";
import { n8nService } from "@/services/n8n";
import { runCheckout } from "@/services/checkout/flow";
import { checkoutRequestSchema } from "@/services/checkout/schema";

/**
 * POST /api/checkout/subscription
 * Runs the Pro purchase on the server, where the SAP and Moloni credentials live.
 * Each service follows its own USE_MOCK_* flag, so SAP can go live while Moloni stays mocked.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutRequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Pedido inválido.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const result = await runCheckout(
      {
        sap: sapService,
        moloni: moloniService,
        activateSubscription: async (order) => {
          const sent = await n8nService.triggerSubscriptionWebhook(order.orderId, order);
          if (!sent.success) throw new Error("Não foi possível ativar a subscrição (n8n).");
        },
      },
      parsed.data,
    );
    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro inesperado no checkout.";
    console.error("Checkout failed:", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
