import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import * as ui from "@/ui";

describe("the ui test project", () => {
  it("renders React into a DOM and has jest-dom matchers available", () => {
    render(<p>il cimitero è aperto</p>);
    expect(screen.getByText("il cimitero è aperto")).toBeInTheDocument();
  });

  it("resolves the @/* tsconfig alias", () => {
    expect(ui).toBeDefined();
  });
});
