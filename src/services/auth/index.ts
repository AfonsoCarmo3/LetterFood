import type { SessionUser } from "@/context/LetterFoodContext";
import { getInitials } from "@/lib/validation";
import { postJson, wait } from "@/services/http";

/**
 * Browser-side authentication service.
 *
 * Mock mode (default) signs in locally so the UI can be used without a backend.
 * Set NEXT_PUBLIC_USE_MOCK_AUTH=false to call the backend instead:
 *   POST /api/auth/login    { email, password }        -> { user: SessionUser }
 *   POST /api/auth/register { name, email, password }  -> { user: SessionUser }
 */
export interface IAuthService {
  signIn(email: string, password: string): Promise<SessionUser>;
  signUp(name: string, email: string, password: string): Promise<SessionUser>;
}

/** Demo account shown on the sign-in page. */
export const DEMO_ACCOUNT = { email: "afonso@letterfood.pt", password: "letterfood" };

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const words = local.split(/[._-]+/).filter(Boolean);
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ") || "Utilizador";
}

class MockAuthService implements IAuthService {
  async signIn(email: string, password: string): Promise<SessionUser> {
    await wait(500);
    if (email.toLowerCase() === DEMO_ACCOUNT.email && password !== DEMO_ACCOUNT.password) {
      throw new Error("Email ou palavra-passe incorretos.");
    }
    const name = email.toLowerCase() === DEMO_ACCOUNT.email ? "Afonso" : nameFromEmail(email);
    return { name, email, initials: getInitials(name) };
  }

  async signUp(name: string, email: string): Promise<SessionUser> {
    await wait(600);
    if (email.toLowerCase() === DEMO_ACCOUNT.email) {
      throw new Error("Já existe uma conta com este email.");
    }
    return { name, email, initials: getInitials(name) };
  }
}

class ApiAuthService implements IAuthService {
  async signIn(email: string, password: string): Promise<SessionUser> {
    const { user } = await postJson<{ user: SessionUser }>("/api/auth/login", { email, password });
    return user;
  }

  async signUp(name: string, email: string, password: string): Promise<SessionUser> {
    const { user } = await postJson<{ user: SessionUser }>("/api/auth/register", {
      name,
      email,
      password,
    });
    return user;
  }
}

export const authService: IAuthService =
  process.env.NEXT_PUBLIC_USE_MOCK_AUTH === "false" ? new ApiAuthService() : new MockAuthService();
