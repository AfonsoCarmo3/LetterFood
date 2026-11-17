import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

describe("Smoke Test Suite", () => {
  it("verifies basic arithmetic and environment sanity", () => {
    expect(1 + 1).toBe(2);
  });

  it("verifies component rendering with testing-library", () => {
    render(<div data-testid="letterfood-app">LetterFood Platform</div>);
    const element = screen.getByTestId("letterfood-app");
    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent("LetterFood Platform");
  });
});
