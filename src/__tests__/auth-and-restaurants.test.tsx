import { renderWithSession } from "@/test/renderWithSession";
import { describe, it, expect } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LetterFoodProvider } from "@/context/LetterFoodContext";
import { UserMenu } from "@/components/layout/UserMenu";
import SignInPage from "@/app/entrar/page";
import RestaurantesPage from "@/app/restaurantes/page";
import PlanosPage from "@/app/planos/page";
import { authService, DEMO_ACCOUNT, DEMO_ACCOUNTS } from "@/services/auth";

describe("Sign-in", () => {
  it("shows the 'Iniciar sessão' link when nobody is signed in", () => {
    window.localStorage.clear();
    render(
      <LetterFoodProvider>
        <UserMenu />
      </LetterFoodProvider>,
    );
    expect(screen.getByRole("link", { name: /Iniciar sessão/i })).toHaveAttribute(
      "href",
      "/entrar",
    );
  });

  it("validates the login form before calling the auth service", async () => {
    render(<SignInPage />);
    fireEvent.click(screen.getByRole("button", { name: "Iniciar sessão" }));
    expect(await screen.findByText("Indica um email válido.")).toBeInTheDocument();
  });

  it("rejects a wrong password for the demo account and accepts the right one", async () => {
    await expect(authService.signIn(DEMO_ACCOUNT.email, "errada")).rejects.toThrow();
    const user = await authService.signIn(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    expect(user).toMatchObject({ name: "Afonso", initials: "A", plan: "pro" });
  });

  it("offers a Pro demo account and a free one", async () => {
    const free = await authService.signIn(DEMO_ACCOUNTS[1].email, DEMO_ACCOUNTS[1].password);
    expect(free.plan).toBe("free");
  });

  it("opens the account menu with a sign-out option for a signed-in user", () => {
    render(<UserMenu userName="João Carmo" userInitials="JC" />);
    fireEvent.click(screen.getByRole("button", { name: "Perfil de João Carmo" }));
    expect(screen.getByRole("menuitem", { name: /Terminar sessão/i })).toBeInTheDocument();
  });
});

describe("Planos", () => {
  it("asks visitors to sign in before buying", () => {
    renderWithSession(<PlanosPage />, { signedIn: false });
    expect(screen.getByRole("button", { name: "Iniciar sessão para comprar" })).toBeInTheDocument();
  });

  it("offers to buy the Pro plan at 10 €/month and shows yearly pricing", () => {
    renderWithSession(<PlanosPage />);
    expect(screen.getByRole("button", { name: "Comprar LetterFood Pro" })).toBeInTheDocument();
    expect(screen.getAllByText(/10,00\s€/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("radio", { name: /Anual/ }));
    expect(screen.getByText("/ano")).toBeInTheDocument();
  });
});

describe("Restaurantes", () => {
  it("filters restaurants by search text and shows an empty state", async () => {
    render(<RestaurantesPage />);
    const search = screen.getByRole("searchbox", { name: "Pesquisar restaurantes" });

    fireEvent.change(search, { target: { value: "sushi" } });
    await waitFor(() => expect(screen.getByText("3 restaurantes encontrados")).toBeInTheDocument());

    fireEvent.change(search, { target: { value: "inexistente" } });
    expect(
      await screen.findByText("Nenhum restaurante encontrado com estes filtros."),
    ).toBeInTheDocument();
  });

  it("links each restaurant card to its detail page", () => {
    render(<RestaurantesPage />);
    expect(screen.getByRole("link", { name: "Taberna Belga" })).toHaveAttribute(
      "href",
      "/restaurantes/rest-taberna-belga",
    );
  });
});

describe("Plan follows the account", () => {
  it("activates Pro when the Pro demo account signs in and resets it on sign-out", async () => {
    window.localStorage.clear();
    const { useLetterFood } = await import("@/context/LetterFoodContext");
    function Probe() {
      const { selectedPlan, signIn, signOut } = useLetterFood();
      return (
        <div>
          <span data-testid="plan">{selectedPlan}</span>
          <button
            type="button"
            onClick={async () => signIn(await authService.signIn(DEMO_ACCOUNT.email, "letterfood"))}
          >
            entrar
          </button>
          <button type="button" onClick={signOut}>
            sair
          </button>
        </div>
      );
    }
    render(
      <LetterFoodProvider>
        <Probe />
      </LetterFoodProvider>,
    );
    expect(screen.getByTestId("plan")).toHaveTextContent("free");
    fireEvent.click(screen.getByRole("button", { name: "entrar" }));
    await waitFor(() => expect(screen.getByTestId("plan")).toHaveTextContent("pro"));
    fireEvent.click(screen.getByRole("button", { name: "sair" }));
    expect(screen.getByTestId("plan")).toHaveTextContent("free");
  });
});
