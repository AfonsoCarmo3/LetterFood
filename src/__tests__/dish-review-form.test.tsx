import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DishReviewForm } from "@/components/features/dishes/DishReviewForm";
import { toIsoDate } from "@/components/ui/DatePicker";
import type { DishItem } from "@/types/homepage";

const dish: DishItem = {
  id: "dish-review-test",
  name: "Sushi Especial",
  restaurant: "Shari Bar",
  city: "Porto",
  category: "sushi",
  gradient: "from-black to-zinc-800",
  accentColor: "#FF6B4A",
  rating: 4.5,
};

describe("DishReviewForm", () => {
  it("submits a dated food review with its rating, repeat status, and tags", () => {
    const onSubmit = vi.fn();
    const onToggleLike = vi.fn();
    render(
      <DishReviewForm
        dish={dish}
        isLiked={false}
        onToggleLike={onToggleLike}
        onSubmit={onSubmit}
      />,
    );

    // LetterFood calendar instead of the browser's date picker.
    fireEvent.click(screen.getByRole("button", { name: /^Data em que comeste o prato:/ }));
    expect(screen.getByRole("dialog", { name: "Data em que comeste o prato" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ontem" }));
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    fireEvent.change(screen.getByLabelText("Título da review"), {
      target: { value: "Fresco e muito bem preparado" },
    });
    fireEvent.change(screen.getByLabelText("A tua review"), {
      target: { value: "O arroz estava no ponto e o peixe era fresco." },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: "Já tinha provado este prato" }));
    const fourStarButton = screen.getByRole("button", { name: "Classificar com 4 estrelas" });
    fireEvent.click(fourStarButton);
    expect(screen.getByRole("group", { name: "Classificação: 4 de 5 estrelas" })).toBeVisible();
    // Clicking the same value again clears it; the left half of a star gives .5.
    fireEvent.click(fourStarButton);
    expect(screen.getByRole("group", { name: "Classificação: 0 de 5 estrelas" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Classificar com 3 estrelas" }));
    expect(screen.getByRole("group", { name: "Classificação: 3 de 5 estrelas" })).toBeVisible();
    fireEvent.change(screen.getByLabelText("Etiquetas (opcional)"), {
      target: { value: "sushi" },
    });
    fireEvent.keyDown(screen.getByLabelText("Etiquetas (opcional)"), { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Gostei deste prato" }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar review" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Fresco e muito bem preparado",
      content: "O arroz estava no ponto e o peixe era fresco.",
      rating: 3,
      reviewedAt: toIsoDate(yesterday),
      wasRepeat: true,
      tags: ["sushi"],
    });
    expect(onToggleLike).toHaveBeenCalledOnce();
  });
});
