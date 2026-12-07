import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithSession } from "@/test/renderWithSession";
import { ProfileHeader } from "@/components/features/profile/ProfileHeader";
import { HeroBanner } from "@/components/features/home/HeroBanner";
import { UserMenu } from "@/components/layout/UserMenu";
import { ALL_DISHES, ALL_RESTAURANTS, AVAILABLE_CITIES } from "@/data/catalogData";
import { getDishImage, matchDishImage } from "@/data/dishImages";
import { baseVotes, communityRating } from "@/lib/ratings";
import { buildStamps, levelFor } from "@/lib/passport";

describe("Dish photos", () => {
  it("gives every catalogue dish its own photo, and the file exists", () => {
    for (const dish of ALL_DISHES) {
      expect(matchDishImage(dish.name), dish.name).not.toBeNull();
      const src = getDishImage(dish);
      expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
    }
  });

  it("matches the photo to the dish name", () => {
    expect(matchDishImage("Polvo à Lagareiro")).toBe("polvo-lagareiro");
    expect(matchDishImage("Migas com Porco Preto")).toBe("migas");
    expect(matchDishImage("Chicken Burger Piri-Piri")).toBe("chicken-burger");
    expect(matchDishImage("Pizza de Presunto e Rúcula")).toBe("pizza-prosciutto");
  });
});

describe("Catalogue size", () => {
  it("covers many cities, islands included, with restaurants for every dish", () => {
    expect(AVAILABLE_CITIES.length).toBeGreaterThanOrEqual(25);
    expect(AVAILABLE_CITIES).toEqual(expect.arrayContaining(["Funchal", "Ponta Delgada"]));
    expect(ALL_DISHES.length).toBeGreaterThanOrEqual(100);
    const names = new Set(ALL_RESTAURANTS.map((r) => r.name));
    for (const dish of ALL_DISHES) expect(names.has(dish.restaurant), dish.restaurant).toBe(true);
  });
});

describe("Community rating", () => {
  it("has an average that matches its own distribution", () => {
    for (const dish of ALL_DISHES) {
      const votes = baseVotes(dish);
      const total = votes.reduce((a, b) => a + b, 0);
      const mean = votes.reduce((acc, n, i) => acc + n * (i + 1), 0) / total;
      expect(mean.toFixed(1), dish.name).toBe((dish.rating ?? 4).toFixed(1));
    }
  });

  it("moves with the user's own rating and shares add up to 100%", () => {
    const dish = ALL_DISHES[0];
    const before = communityRating(dish, 0);
    const after = communityRating(dish, 1);
    expect(after.total).toBe(before.total + 1);
    expect(after.votes[0]).toBe(before.votes[0] + 1);
    expect(after.average!).toBeLessThan(before.average!);
    expect(after.userBucket).toBe(1);
    const shares = after.votes.map((v) => (v / after.total) * 100);
    expect(shares.reduce((a, b) => a + b, 0)).toBeCloseTo(100);
  });
});

describe("Passaporte Gastronómico", () => {
  it("stamps the city of each tasted dish and levels up", () => {
    const stamps = buildStamps(["dish-espetada", "dish-tentugal"]);
    expect(stamps.find((s) => s.city === "Funchal")?.unlocked).toBe(true);
    expect(stamps.find((s) => s.city === "Coimbra")?.unlocked).toBe(true);
    expect(stamps.filter((s) => s.unlocked)).toHaveLength(2);
    expect(levelFor(0).current.name).toBe("Provador Curioso");
    expect(levelFor(3).current.name).toBe("Garfo Viajante");
    expect(levelFor(25).next).toBeNull();
  });
});

describe("Profile name", () => {
  it("updates the greeting, the avatar initials and the menu after editing", () => {
    renderWithSession(
      <>
        <UserMenu />
        <HeroBanner />
        <ProfileHeader />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Editar Perfil/i }));
    fireEvent.change(screen.getByLabelText("Nome do perfil"), {
      target: { value: "Mariana Costa" },
    });
    fireEvent.submit(screen.getByLabelText("Nome do perfil").closest("form")!);

    expect(
      screen.getByRole("heading", { name: /Bem-vindo de volta, Mariana Costa\./ }),
    ).toBeInTheDocument();
    const avatar = screen.getByRole("button", { name: "Perfil de Mariana Costa" });
    expect(avatar).toHaveTextContent("MC");
    fireEvent.click(avatar);
    expect(screen.getByRole("menu")).toHaveTextContent("Mariana Costa");
  });
});
