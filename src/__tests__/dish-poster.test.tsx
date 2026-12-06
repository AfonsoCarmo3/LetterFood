import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DishPoster } from "@/components/ui/DishPoster";
import { WantToEatAgainSection } from "@/components/features/profile/WantToEatAgainSection";
import { LetterFoodProvider } from "@/context/LetterFoodContext";
import { renderWithSession } from "@/test/renderWithSession";

const dishProps = {
  name: "Francesinha Especial",
  restaurant: "Taberna Belga",
  city: "Braga",
  category: "francesinha" as const,
};

describe("Dish poster food actions", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("offers a try-list action for dishes that have not been tried", () => {
    render(
      <LetterFoodProvider>
        <DishPoster {...dishProps} dishId="dish-amigos-2" />
      </LetterFoodProvider>,
    );

    expect(screen.getByRole("button", { name: "Quero provar" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.queryByRole("button", { name: "Já provei" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Gostei" })).not.toBeInTheDocument();
  });

  it("saves tried dishes to the profile's eat-again section", () => {
    renderWithSession(
      <>
        <DishPoster {...dishProps} dishId="dish-amigos-1" />
        <WantToEatAgainSection />
      </>,
      { extraState: { watchedIds: ["dish-amigos-1"] } },
    );

    const repeatButton = screen.getByRole("button", { name: "Quero voltar a comer" });
    expect(repeatButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(repeatButton);

    expect(repeatButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: /Francesinha Especial/ })).toHaveAttribute(
      "href",
      "/pratos/dish-amigos-1",
    );
  });
});
