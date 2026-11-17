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

describe("Homepage - Layout and Feature Components", () => {
  it("renders Navbar with brand logo, nav links and user avatar", () => {
    render(<Navbar userName="João Carmo" />);

    expect(screen.getByRole("link", { name: /LetterFood Início/i })).toBeInTheDocument();
    expect(screen.getAllByText("LOGO").length).toBe(3);
    expect(screen.getByLabelText(/Pesquisar/i)).toBeInTheDocument();
    expect(screen.getByAltText("João Carmo")).toBeInTheDocument();
  });

  it("renders HeroBanner with personalized greeting and search inputs", () => {
    render(<HeroBanner userName="Afonso" defaultLocation="Braga" defaultDish="Francesinha" />);

    expect(
      screen.getByRole("heading", {
        name: /Bem-vindo de volta, Afonso\. O que lhe está a apetecer hoje\?/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Localização/i)).toHaveValue("Braga");
    expect(screen.getByPlaceholderText(/Pesquisar prato\.\.\./i)).toHaveValue("Francesinha");
  });

  it("renders DishSection for 'Popular entre amigos' with author and rating stars", () => {
    render(<DishSection title="Popular entre amigos" dishes={POPULAR_AMIGOS_DISHES} />);

    expect(screen.getByRole("heading", { name: "Popular entre amigos" })).toBeInTheDocument();
    expect(screen.getAllByText("Afonso").length).toBe(4);
    expect(screen.getByAltText(/Prato de Francesinha Especial/i)).toBeInTheDocument();
    expect(screen.getByAltText(/Prato de rolos de Sushi/i)).toBeInTheDocument();
  });

  it("renders DishSection for 'Popular em Portugal'", () => {
    render(<DishSection title="Popular em Portugal" dishes={POPULAR_PORTUGAL_DISHES} />);

    expect(screen.getByRole("heading", { name: "Popular em Portugal" })).toBeInTheDocument();
    expect(screen.getByAltText("Francesinha tradicional portuguesa")).toBeInTheDocument();
    expect(screen.getByAltText("Combinado de sushi fresco")).toBeInTheDocument();
  });

  it("renders LatestReviewsSection with both featured reviews", () => {
    render(<LatestReviewsSection reviews={LATEST_REVIEWS} />);

    expect(screen.getByRole("heading", { name: "Últimas Reviews" })).toBeInTheDocument();
    expect(screen.getByText("Francesinha de respeito, mas traz fome!")).toBeInTheDocument();
    expect(
      screen.getByText("Sushi fresco e bem feito, só o arroz podia estar mais afinado"),
    ).toBeInTheDocument();
  });

  it("renders Footer with copyright and social links", () => {
    render(<Footer />);

    expect(screen.getByText(/EPIC Júnior · Universidade do Minho/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Website EPIC Júnior/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Canal YouTube LetterFood/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Universidade do Minho/i)).toBeInTheDocument();
  });

  it("renders the entire Home page integrated without runtime errors", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { name: /Bem-vindo de volta/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Popular entre amigos" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Popular em Portugal" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Últimas Reviews" })).toBeInTheDocument();
  });
});
