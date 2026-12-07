import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithSession } from "@/test/renderWithSession";
import { ProfileHeader } from "@/components/features/profile/ProfileHeader";
import { HeroBanner } from "@/components/features/home/HeroBanner";
import { UserMenu } from "@/components/layout/UserMenu";
import { FavoritesSection } from "@/components/features/profile/FavoritesSection";
import { ALL_DISHES, ALL_RESTAURANTS, AVAILABLE_CITIES } from "@/data/catalogData";
import { getDishImage } from "@/data/dishImages";
import { baseVotes, communityRating } from "@/lib/ratings";
import { buildStamps, levelFor } from "@/lib/passport";

describe("Dish photos", () => {
  it("gives every catalogue dish its own photo, never repeated", () => {
    const seen = new Map<string, string>();
    for (const dish of ALL_DISHES) {
      const file = join(process.cwd(), "public", getDishImage(dish));
      expect(existsSync(file), file).toBe(true);
      const digest = createHash("sha1").update(readFileSync(file)).digest("hex");
      expect(seen.get(digest), `${dish.name} repeats the photo of ${seen.get(digest)}`).toBe(
        undefined,
      );
      seen.set(digest, dish.name);
    }
  });
});

describe("Catalogue size", () => {
  it("covers many mainland cities (no islands), with restaurants for every dish", () => {
    expect(AVAILABLE_CITIES.length).toBeGreaterThanOrEqual(25);
    expect(AVAILABLE_CITIES).not.toEqual(expect.arrayContaining(["Funchal"]));
    expect(AVAILABLE_CITIES).not.toEqual(expect.arrayContaining(["Ponta Delgada"]));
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
    const stamps = buildStamps(["dish-alheira", "dish-tentugal"]);
    expect(stamps.find((s) => s.city === "Mirandela")?.unlocked).toBe(true);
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

describe("Comidas Favoritas", () => {
  it("shows the user's own rating, never a friend's", () => {
    renderWithSession(<FavoritesSection moreHref={null} />, {
      extraState: { likedIds: ["dish-amigos-2"], ratings: { "dish-amigos-2": 3 } },
    });
    expect(screen.getByText("Combinado Sushi Tokusen")).toBeInTheDocument();
    expect(screen.queryByText("Luísa Marques")).not.toBeInTheDocument();
    expect(screen.getByText("A tua nota:")).toBeInTheDocument();
  });
});
