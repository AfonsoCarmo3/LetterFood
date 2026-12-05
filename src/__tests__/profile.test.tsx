import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ProfilePage from "@/app/perfil/page";
import { ProfileHeader } from "@/components/features/profile/ProfileHeader";
import { FAVORITE_DISHES, PROFILE_STATS, RECENT_ACTIVITY_DISHES } from "@/data/profileData";
import { getDishById } from "@/data/catalogData";

describe("Profile Page (/perfil) - Feature & Page Tests", () => {
  it("renders ProfileHeader with user name, avatar initials, edit button and stats", () => {
    render(<ProfileHeader name="Afonso" initials="JC" stats={PROFILE_STATS} />);

    expect(screen.getByRole("heading", { name: "Afonso" })).toBeInTheDocument();
    expect(screen.getByText("JC")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Editar Perfil" })).toBeInTheDocument();

    // Verify stats from mockup
    expect(screen.getByText("140")).toBeInTheDocument();
    expect(screen.getByText("Comidas")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.getByText("Este ano")).toBeInTheDocument();
    expect(screen.getByText("A seguir")).toBeInTheDocument();
    expect(screen.getByText("Seguidores")).toBeInTheDocument();
  });

  it("renders the entire ProfilePage integrated with all sections", () => {
    render(<ProfilePage />);

    // Header & Profile Header
    expect(screen.getAllByRole("link", { name: /LetterFood Início/i }).length).toBe(2);
    expect(screen.getByRole("heading", { name: "Afonso" })).toBeInTheDocument();

    // Profile Sections
    expect(screen.getByRole("heading", { name: "Comidas Favoritas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quero provar" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quero voltar a comer" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Atividade Recente" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Últimas Reviews" })).toBeInTheDocument();

    // Footer
    expect(
      screen.getByText(/© LetterFood · Universidade do Minho · All rights reserved/i),
    ).toBeInTheDocument();
  });

  it("points every 'Mais' link to a real profile page", () => {
    render(<ProfilePage />);

    const hrefs = screen
      .getAllByRole("link", { name: "Mais" })
      .map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual([
      "/perfil/favoritas",
      "/perfil/quero-provar",
      "/perfil/quero-voltar-a-comer",
      "/perfil/atividade",
      "/perfil/reviews",
    ]);
  });

  it("uses catalog dish ids so favorite and activity dishes open their detail page", () => {
    for (const dish of [...FAVORITE_DISHES, ...RECENT_ACTIVITY_DISHES]) {
      expect(getDishById(dish.id)).toBeDefined();
    }
  });
});
