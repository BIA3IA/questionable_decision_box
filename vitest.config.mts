import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Two projects, deliberately separated (technical-spec §9):
 *
 *  - `core` runs the domain, application and persistence layers in a plain Node
 *    environment. It has no DOM and no React plugin, so a component sneaking
 *    into `core/` fails here as well as in lint.
 *  - `ui` runs component tests in jsdom with the React plugin and Testing Library.
 *
 * `resolve.tsconfigPaths` is Vite's native handling of the `@/*` alias from
 * tsconfig.json; the `vite-tsconfig-paths` plugin is unnecessary on Vite 8.
 * Plugins are declared per project: a Vitest project is its own Vite config and
 * does not inherit the root `plugins` array.
 */
export default defineConfig({
  test: {
    projects: [
      {
        resolve: { tsconfigPaths: true },
        test: {
          name: "core",
          environment: "node",
          include: ["{core,engine,persistence}/**/*.test.ts"],
        },
      },
      {
        plugins: [react()],
        resolve: { tsconfigPaths: true },
        test: {
          name: "ui",
          environment: "jsdom",
          include: ["ui/**/*.test.tsx"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
    ],
  },
});
