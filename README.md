# Scatola delle decisioni discutibili

Un oracolo scortese: prende decisioni al posto tuo, blocca gli impulsi e
seppellisce i rimuginii nel **Cimitero delle pessime decisioni**. Se provi a
riesumare un pensiero già sepolto, la Scatola ti accusa di scavare.

Web application (Next.js 16 · React 19 · Tailwind 4 · TypeScript), local-first:
nessun backend, nessun account, nessuna AI. I dati restano nel browser.
La stessa logica alimenterà un giorno lo schermo del dispositivo fisico.

## Getting started

Package manager: **pnpm**.

```bash
pnpm install
pnpm dev
```

Apri [http://localhost:3000](http://localhost:3000).

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Development server (Turbopack) |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint, including the `core/` boundary rule |
| `pnpm test` | Vitest, both projects (`core` in Node, `ui` in jsdom) |
| `pnpm test:watch` | Vitest in watch mode |

## Layout

| Directory | Role |
| --- | --- |
| `app/` | Next routes. Thin: they compose UI and own no logic |
| `core/` | Pure domain. No React, no Next, no I/O — enforced by lint |
| `engine/` | Use cases, with ports injected |
| `persistence/` | Browser-storage adapters, envelope schema and migrations |
| `ui/` | Screens (device-grade), simulator shell, dashboard, React state |

## Documentation

- [docs/product-spec.md](docs/product-spec.md) — objective, flows, requirements, non-goals, acceptance criteria
- [docs/technical-spec.md](docs/technical-spec.md) — architecture, contracts, persistence, matching, testing strategy
- [docs/roadmap.md](docs/roadmap.md) — milestones, tasks, verification
- [docs/reference/](docs/reference/) — the original planning document, kept as historical input

Current state: **M0 complete** (foundation, theme and verification harness).
