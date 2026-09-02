import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library's automatic cleanup relies on a global `afterEach`, which
// Vitest only provides when `globals` is enabled. It is not, so unmount here.
afterEach(cleanup);
