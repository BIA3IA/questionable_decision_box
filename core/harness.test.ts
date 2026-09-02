import { describe, expect, it } from "vitest";

import * as core from "@/core";

describe("the core test project", () => {
  it("runs without a DOM, so domain code cannot quietly depend on one", () => {
    expect(typeof document).toBe("undefined");
    expect(typeof window).toBe("undefined");
  });

  it("resolves the @/* tsconfig alias", () => {
    expect(core).toBeDefined();
  });
});
