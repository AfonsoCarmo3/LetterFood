import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { LetterFoodProvider, type PlanTier } from "@/context/LetterFoodContext";
import { ToastProvider } from "@/context/ToastContext";

const STORAGE_KEY = "letterfood_state_v2";

interface SessionOptions {
  signedIn?: boolean;
  plan?: PlanTier;
  extraState?: Record<string, unknown>;
}

/** Renders `ui` inside the real providers, seeding localStorage with a session. */
export function renderWithSession(
  ui: ReactElement,
  { signedIn = true, plan = "free", extraState = {} }: SessionOptions = {},
) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      user: signedIn ? { name: "Afonso", email: "afonso@letterfood.pt", initials: "A" } : null,
      profileName: "Afonso",
      selectedPlan: plan,
      ...extraState,
    }),
  );
  return render(
    <LetterFoodProvider>
      <ToastProvider>{ui}</ToastProvider>
    </LetterFoodProvider>,
  );
}
