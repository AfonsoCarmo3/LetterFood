import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeroBanner } from "@/components/features/home/HeroBanner";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("HeroBanner search", () => {
  beforeEach(() => {
    push.mockClear();
  });

  it("navigates with only the selected city filter", () => {
    render(<HeroBanner />);

    fireEvent.change(screen.getByRole("combobox", { name: "Localização" }), {
      target: { value: "Braga" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submeter pesquisa" }));

    expect(push).toHaveBeenCalledWith("/pratos?city=Braga");
  });

  it("navigates with only the dish search query", () => {
    render(<HeroBanner />);

    fireEvent.change(screen.getByRole("textbox", { name: "Pesquisar prato" }), {
      target: { value: "Francesinha" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submeter pesquisa" }));

    expect(push).toHaveBeenCalledWith("/pratos?q=Francesinha");
  });
});
