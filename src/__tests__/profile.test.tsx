import { describe, it, expect } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import ProfilePage from "@/app/perfil/page";
import { ProfileHeader } from "@/components/features/profile/ProfileHeader";
import { getDemoSeed, PROFILE_REVIEWS } from "@/data/profileData";
import { getDishById } from "@/data/catalogData";
import { renderWithSession } from "@/test/renderWithSession";

describe("Profile Page (/perfil) - Feature & Page Tests", () => {
  it("shows live stats: tasted dishes, reviews this year, following and followers", () => {
    const year = new Date().getFullYear();
    renderWithSession(<ProfileHeader name="Afonso" initials="JC" />, {
      extraState: {
        watchedIds: ["dish-amigos-1", "dish-amigos-2", "dish-pt-1"],
        customReviews: {
          "dish-amigos-1": [{ ...PROFILE_REVIEWS[0], reviewedAt: `${year}-01-10` }],
          "dish-amigos-2": [{ ...PROFILE_REVIEWS[1], reviewedAt: `${year - 1}-05-10` }],
        },
        followingUserIds: ["friend-mariana", "friend-joao"],
      },
    });

    expect(screen.getByRole("heading", { name: "Afonso" })).toBeInTheDocument();
    expect(screen.getByText("JC")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Editar Perfil" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /3\s*Comidas/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /1\s*Este ano/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /2\s*A seguir/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /5\s*Seguidores/ })).toBeInTheDocument();
  });

  it("opens the followers pop-up with the team members and lets you follow back", () => {
    renderWithSession(<ProfileHeader name="Afonso" />, {
      extraState: { followingUserIds: ["friend-mariana"] },
    });
    fireEvent.click(screen.getByRole("button", { name: /Seguidores/ }));
    const dialog = screen.getByRole("dialog", { name: "Seguidores" });
    for (const name of [
      "Mariana Esteves",
      "Luísa Marques",
      "Gustavo Von Hafe",
      "Guilherme Almeida",
      "João Carmo",
    ]) {
      expect(within(dialog).getByText(name)).toBeInTheDocument();
    }
    fireEvent.click(within(dialog).getByRole("button", { name: "Seguir João Carmo" }));
    expect(screen.getByRole("button", { name: /2\s*A seguir/ })).toBeInTheDocument();
  });

  it("renders the entire ProfilePage integrated with all sections", () => {
    renderWithSession(<ProfilePage />);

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
    renderWithSession(<ProfilePage />);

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

  it("seeds the demo account only with real catalog dishes", () => {
    const seed = getDemoSeed("afonso@letterfood.pt");
    for (const id of [...seed.watchedIds!, ...seed.likedIds!, ...seed.watchlistIds!]) {
      expect(getDishById(id)).toBeDefined();
    }
    expect(getDemoSeed("outra@pessoa.pt")).toEqual({});
  });

  it("asks visitors to sign in instead of showing the profile", () => {
    renderWithSession(<ProfilePage />, { signedIn: false });
    expect(screen.getByText("Esta página é privada.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Comidas Favoritas" })).not.toBeInTheDocument();
  });

  it("locks detailed statistics on the free plan and shows them on Pro", () => {
    const { unmount } = renderWithSession(<ProfilePage />);
    expect(screen.getByRole("link", { name: "Desbloquear com o Pro" })).toBeInTheDocument();
    unmount();

    renderWithSession(<ProfilePage />, {
      plan: "pro",
      extraState: { watchedIds: ["dish-amigos-1", "dish-pt-1"] },
    });
    expect(screen.queryByRole("link", { name: "Desbloquear com o Pro" })).not.toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Pratos provados por categoria" })).toBeInTheDocument();
  });
});
