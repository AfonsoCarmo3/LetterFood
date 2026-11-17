import { describe, it, expect } from "vitest";
import { env } from "@/config/env";

describe("Environment Configuration", () => {
  it("loads and validates environment defaults successfully", () => {
    expect(env).toBeDefined();
    expect(typeof env.SAP_CLIENT).toBe("string");
    expect(typeof env.MOLONI_COMPANY_ID).toBe("number");
    expect(typeof env.USE_MOCK_SAP).toBe("boolean");
  });
});
