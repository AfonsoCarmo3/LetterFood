import { describe, it, expect } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderWithSession } from "@/test/renderWithSession";
import { HeroBanner } from "@/components/features/home/HeroBanner";
import { MyListsSection } from "@/components/features/lists/MyListsSection";
import { PortugalMap } from "@/components/features/restaurants/PortugalMap";
import { ReviewCard } from "@/components/features/home/ReviewCard";
import DishDetailPage from "@/app/pratos/[id]/page";
import { ALL_RESTAURANTS, getDishById, getSimilarDishes } from "@/data/catalogData";
import { LATEST_REVIEWS } from "@/data/homepageData";

describe("Session name everywhere", () => {
  it("greets the signed-in user by name and visitors generically", () => {
    const { unmount } = renderWithSession(<HeroBanner />);
    expect(
      screen.getByRole("heading", { name: /Bem-vindo de volta, Afonso\./ }),
    ).toBeInTheDocument();
    unmount();

    renderWithSession(<HeroBanner />, { signedIn: false });
    expect(screen.getByRole("heading", { name: /Bem-vindo ao LetterFood\./ })).toBeInTheDocument();
  });
});

describe("Own lists", () => {
  it("creates a list and shows a confirmation toast", () => {
    renderWithSession(<MyListsSection />, { extraState: { myLists: [] } });
    fireEvent.click(screen.getByRole("button", { name: /Nova lista/ }));

    const dialog = screen.getByRole("dialog", { name: "Nova lista" });
    fireEvent.change(within(dialog).getByPlaceholderText(/Melhores tascas/), {
      target: { value: "Tascas de Braga" },
    });
    fireEvent.click(within(dialog).getByLabelText(/Francesinha Especial/));
    fireEvent.click(within(dialog).getByRole("button", { name: "Criar lista" }));

    expect(screen.getByRole("button", { name: /Abrir lista Tascas de Braga/ })).toBeInTheDocument();
    expect(screen.getByText("Lista “Tascas de Braga” criada.")).toBeInTheDocument();
  });

  it("limits the free plan to 3 lists", () => {
    const lists = [1, 2, 3].map((n) => ({
      id: `l${n}`,
      title: `Lista ${n}`,
      description: "",
      dishIds: [],
      createdAt: "2026-01-01",
    }));
    renderWithSession(<MyListsSection />, { extraState: { myLists: lists } });
    fireEvent.click(screen.getByRole("button", { name: /Nova lista/ }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText(/O plano Gratuito permite 3 listas/)).toBeInTheDocument();
  });
});

describe("Dish page", () => {
  it("shows price, links the restaurant and lists similar dishes", () => {
    renderWithSession(<DishDetailPage />);
    expect(screen.getByText("preço médio")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Taberna Belga" })).toHaveAttribute(
      "href",
      "/restaurantes/rest-taberna-belga",
    );
    expect(screen.getByRole("heading", { name: "Pratos parecidos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Adicionar a lista/ })).toBeInTheDocument();
  });

  it("asks visitors to sign in before writing a review", () => {
    renderWithSession(<DishDetailPage />, { signedIn: false });
    expect(screen.getByText(/Inicia sessão para escrever uma review/)).toBeInTheDocument();
  });

  it("never suggests the dish itself as similar", () => {
    const dish = getDishById("dish-amigos-1")!;
    expect(getSimilarDishes(dish).map((d) => d.id)).not.toContain(dish.id);
  });
});

describe("Pro badge", () => {
  it("marks reviews written by Pro members", () => {
    render(<ReviewCard review={{ ...LATEST_REVIEWS[0], authorIsPro: true }} />);
    expect(screen.getByTitle("Membro LetterFood Pro")).toBeInTheDocument();
  });
});

describe("Restaurants map", () => {
  it("has one pin per city and selects a city on click", () => {
    let selected = "all";
    render(
      <PortugalMap
        restaurants={ALL_RESTAURANTS}
        selectedCity={selected}
        onSelectCity={(c) => (selected = c)}
      />,
    );
    const cities = new Set(ALL_RESTAURANTS.map((r) => r.city));
    expect(screen.getAllByRole("button")).toHaveLength(cities.size);
    fireEvent.click(screen.getByRole("button", { name: /Braga: 3 restaurantes/ }));
    expect(selected).toBe("Braga");
  });
});
