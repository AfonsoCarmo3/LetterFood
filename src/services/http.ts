/**
 * Minimal JSON POST helper for browser-side services that talk to the
 * LetterFood backend (Next.js route handlers). Throws with the server's
 * `error` message when the response is not OK.
 */
export async function postJson<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? `Pedido falhou (${response.status}).`);
  }
  return data as TResponse;
}

/** Resolves after `ms` milliseconds; used by mocks to feel like a network call. */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
