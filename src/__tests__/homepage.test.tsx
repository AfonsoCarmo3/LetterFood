import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroBanner } from "@/components/features/home/HeroBanner";
import { DishSection } from "@/components/features/home/DishSection";
import { LatestReviewsSection } from "@/components/features/home/LatestReviewsSection";
import {
  POPULAR_AMIGOS_DISHES,
  POPULAR_PORTUGAL_DISHES,
  LATEST_REVIEWS,
} from "@/data/homepageData";

describe("Homepage - Letterboxd Inspired Layout and Feature Components", () => {
  it("renders Navbar with brand logo, nav links and user initials avatar", () => {
    render(<Navbar userName="João Carmo" userInitials="JC" />);

    expect(screen.getByRole("link", { name: /LetterFood Início/i })).toBeInTheDocument();
    expect(screen.getByText("PRATOS")).toBeInTheDocument();
    expect(screen.getByText("RESTAURANTES")).toBeInTheDocument();
    expect(screen.getByText("LISTAS")).toBeInTheDocument();
    expect(screen.getByLabelText(/Pesquisar/i)).toBeInTheDocument();
    expect(screen.getByText("JC")).toBeInTheDocument();
  });

  it("renders HeroBanner with personalized greeting, location pin and search inputs", () => {
    render(<HeroBanner userName="Afonso" defaultLocation="Braga" defaultDish="Francesinha" />);

    expect(
      screen.getByRole("heading", {
        name: /Bem-vindo de volta, Afonso\. O que lhe está a apetecer hoje\?/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Localização/i)).toHaveValue("Braga");
    expect(screen.getByPlaceholderText(/Pesquisar prato\.\.\./i)).toHaveValue("Francesinha");
  });

  it("renders DishSection for 'Popular entre amigos' with 5 poster cards, author and rating stars", () => {
    render(<DishSection title="Popular entre amigos" dishes={POPULAR_AMIGOS_DISHES} />);

    expect(screen.getByRole("heading", { name: "Popular entre amigos" })).toBeInTheDocument();
    // Each dish shows a different friend (the project team).
    for (const friend of [
      "Guilherme Almeida",
      "Luísa Marques",
      "Gustavo Von Hafe",
      "João Carmo",
      "Mariana Esteves",
    ]) {
      expect(screen.getByText(friend)).toBeInTheDocument();
    }
    expect(screen.getByText("Francesinha Especial")).toBeInTheDocument();
    expect(screen.getByText("Combinado Sushi Tokusen")).toBeInTheDocument();
    expect(screen.getByText("Polvo à Lagareiro")).toBeInTheDocument();
  });

  it("renders DishSection for 'Popular em Portugal' with 5 poster cards", () => {
    render(<DishSection title="Popular em Portugal" dishes={POPULAR_PORTUGAL_DISHES} />);

    expect(screen.getByRole("heading", { name: "Popular em Portugal" })).toBeInTheDocument();
    expect(screen.getByText("Francesinha Brasão")).toBeInTheDocument();
    expect(screen.getByText("Degustação Freestyle")).toBeInTheDocument();
    expect(screen.getByText("Pastel de Nata Artesanal")).toBeInTheDocument();
  });

  it("renders LatestReviewsSection with both featured reviews", () => {
    render(<LatestReviewsSection reviews={LATEST_REVIEWS} />);

    expect(screen.getByRole("heading", { name: "Últimas Reviews" })).toBeInTheDocument();
    expect(screen.getByText("Francesinha de respeito, mas traz fome!")).toBeInTheDocument();
    expect(
      screen.getByText("Sushi fresco e bem feito, só o arroz podia estar mais afinado"),
    ).toBeInTheDocument();
    expect(screen.getByText(/42 pessoas gostaram/i)).toBeInTheDocument();
  });

  it("renders Footer with exact copyright notice", () => {
    render(<Footer />);

    expect(
      screen.getByText(/© LetterFood · Universidade do Minho · All rights reserved/i),
    ).toBeInTheDocument();
  });

  it("renders the entire Home page integrated without runtime errors", () => {
    render(<Home />);

    // Without a session the hero greets visitors generically.
    expect(screen.getByRole("heading", { name: /Bem-vindo ao LetterFood/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Popular entre amigos" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Popular em Portugal" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Listas da Comunidade" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Últimas Reviews" })).toBeInTheDocument();
  });
});
