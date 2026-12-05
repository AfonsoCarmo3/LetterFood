import type { SessionUser } from "@/context/LetterFoodContext";
import { getInitials } from "@/lib/validation";
import { postJson, wait } from "@/services/http";

/**
 * Browser-side authentication service.
 *
 * Mock mode (default) signs in locally so the UI can be used without a backend.
 * Set NEXT_PUBLIC_USE_MOCK_AUTH=false to call the backend instead:
 *   POST /api/auth/login    { email, password }        -> { user: SessionUser } (user.plan = "free" | "pro")
 *   POST /api/auth/register { name, email, password }  -> { user: SessionUser }
 */
export interface IAuthService {
  signIn(email: string, password: string): Promise<SessionUser>;
  signUp(name: string, email: string, password: string): Promise<SessionUser>;
}

/** Demo accounts shown on the sign-in page: one Pro, one on the free plan. */
export const DEMO_ACCOUNTS = [
  { email: "afonso@letterfood.pt", password: "letterfood", name: "Afonso", plan: "pro" },
  { email: "gratuito@letterfood.pt", password: "letterfood", name: "Inês", plan: "free" },
] as const;

/** Main demo account (LetterFood Pro). */
export const DEMO_ACCOUNT = DEMO_ACCOUNTS[0];

function findDemoAccount(email: string) {
  return DEMO_ACCOUNTS.find((account) => account.email === email.trim().toLowerCase());
}

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const words = local.split(/[._-]+/).filter(Boolean);
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ") || "Utilizador";
}

class MockAuthService implements IAuthService {
  async signIn(email: string, password: string): Promise<SessionUser> {
    await wait(500);
    const demo = findDemoAccount(email);
    if (demo) {
      if (password !== demo.password) throw new Error("Email ou palavra-passe incorretos.");
      return {
        name: demo.name,
        email: demo.email,
        initials: getInitials(demo.name),
        plan: demo.plan,
      };
    }
    const name = nameFromEmail(email);
    return { name, email, initials: getInitials(name) };
  }

  async signUp(name: string, email: string): Promise<SessionUser> {
    await wait(600);
    if (findDemoAccount(email)) {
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
