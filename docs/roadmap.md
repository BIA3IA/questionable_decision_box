# Roadmap — Decision Box web application

Ordered, dependency-aware milestones. Product behaviour and acceptance criteria (AC-n) are defined in [product-spec.md](./product-spec.md); architecture, contracts and the test strategy are in [technical-spec.md](./technical-spec.md). This document adds only **order, tasks, verification and completion criteria**.

No time estimates. Complexity is relative: **S** small, **M** medium, **L** large.

**The stated product milestone** — "I open the site, write or dictate a rumination, the Box turns it into a grave with an epitaph, and if I write something similar again it accuses me of digging it back up" — is delivered by **M0 + M1 + M2 + M3**. Voice arrives in M4 as progressive enhancement, exactly as the browser-support evidence requires (technical-spec §7). Everything after M3 is optional to that outcome.

Refinement of the historical phase order, and why: the historical plan was *all UI → all logic → all persistence → matching*. This roadmap keeps the visual-satisfaction-first instinct (M1) but then ships **burial as one complete vertical slice** (M2: domain + persistence + UI together) rather than a headless engine nobody can see, and puts modes **after** the cemetery instead of before it, because the cemetery is the product and Chaos/Rational are not.

---

## Decisions to settle before M0 (or accept the defaults)

| # | Decision | Default | Cost of changing later |
|---|---|---|---|
| D-1 | Package manager | **Resolved: pnpm.** The scaffold's `package-lock.json` is converted in M0, before any dependency is added | Settled — no longer open |
| D-2 | Product decisions O1–O5 in product-spec §3 | The stated defaults | Each is a constant, a copy change or one UI field |

Nothing else is unresolved. No milestone below contains a "decide this later".

---

## M0 — Foundation, theme and verification harness ✅ IMPLEMENTED

**Complexity: S.** No dependencies.

**Objective.** Remove the starter, establish the layer skeleton with its lint boundary, install the fixed dark theme, and make `typecheck` / `lint` / `test` real commands that pass.

**User-visible outcome.** `/` is a matte-black, purple-glowing page titled *Scatola delle decisioni discutibili*, in Italian, with no trace of `create-next-app`.

**Affected areas.** `package.json`, `eslint.config.mjs`, `vitest.config.mts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `public/`, new `core/`, `engine/`, `persistence/`, `ui/` directories.

**Tasks, in order.**
1. **Switch to pnpm (D-1), before anything else in this milestone.** In order: `pnpm import` (reads `package-lock.json` and writes `pnpm-lock.yaml`, preserving the currently resolved versions), then delete `package-lock.json` and `node_modules`, then `pnpm install`, then confirm `pnpm lint` and `pnpm build` still work on the untouched scaffold. Update the README's Getting Started block to pnpm. `.gitignore` already covers `node_modules`, `.pnp.*` and `.pnpm-debug.log*`, so it needs no change. Do not add `.npmrc` or `node-linker=hoisted`. From here on, every command in this roadmap is a `pnpm` command. *Implementation note:* pnpm refuses to run any script while a dependency's install script is unapproved, and `eslint-config-next` has one (`unrs-resolver`). It is allowed in `pnpm-workspace.yaml` — see technical-spec §1.
2. Add dev dependencies (`pnpm add -D --save-exact …`): `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/user-event`. Pin to the versions recorded in technical-spec §1. `vite-tsconfig-paths` is deliberately **not** installed: Vite 8 resolves tsconfig paths natively.
3. Add `vitest.config.mts` with two `test.projects`: `core` (`environment: "node"`, matching `{core,engine,persistence}/**/*.test.ts`) and `ui` (`environment: "jsdom"`, `@vitejs/plugin-react`, a setup file importing `@testing-library/jest-dom/vitest`). Set `resolve.tsconfigPaths: true` on both. Declare plugins per project — a Vitest project is its own Vite config and does not inherit the root `plugins`. The setup file must also call `cleanup()` in `afterEach`: Testing Library's automatic cleanup needs a global `afterEach`, which Vitest does not provide unless `globals` is enabled.
4. Add scripts: `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `test:watch` (`vitest`). Add a root `vitest-env.d.ts` containing `/// <reference types="vitest/jsdom" />` — deliberately **not** a `compilerOptions.types` array in `tsconfig.json`, which would switch off automatic inclusion of `@types/node` and `@types/react`. (That reference types only Vitest's `jsdom` global; DOM types themselves already come from `lib: ["dom"]`.)
5. Add the `core/**` `no-restricted-imports` boundary rule to `eslint.config.mjs` (technical-spec §2).
6. Create the layer directories with an index or a placeholder module each, plus one trivial passing test per Vitest project so the harness is provably wired.
7. Rewrite `app/globals.css`: delete the starter tokens, the `prefers-color-scheme` blocks and `font-family: Arial`; add the `@theme` palette, fonts and keyframes from technical-spec §8.
8. Rewrite `app/layout.tsx`: `lang="it"`, real `metadata` (title, description), `Geist_Mono` + the engraved display face as CSS variables, `body` on `--color-void`.
9. Replace `app/page.tsx` with a minimal in-voice placeholder. Delete the starter SVGs from `public/` and the Next.js `app/favicon.ico`, and add an on-brand `app/icon.svg` in its place (AC-1 covers the browser tab too).
10. Commit `AGENTS.md` as regenerated by `next dev`, if it changed.

**Verification.** `pnpm typecheck`, `pnpm lint`, `pnpm test` all pass. A deliberate `import React from "react"` inside a `core/` file fails lint (then remove it). `pnpm build` succeeds. `pnpm-lock.yaml` exists and `package-lock.json` does not. Load `/`: black background, purple accent, Italian title, no starter content.

**Completion criteria.** AC-1, AC-2, AC-3.

**Explicitly deferred.** All product behaviour. No engine, no storage, no screens. Playwright is not installed yet — there is no flow to run.

**Outcome.** Implemented. `pnpm typecheck`, `pnpm lint`, `pnpm test` (4 tests, both projects) and `pnpm build` pass; the boundary rule was proved by a deliberate violation; the served page carries `lang="it"`, the real title and no starter content. The visual judgement ("does it read as the object?") is the user's and belongs to the M1 visual pass.

---

## M1 — The Box as an object: screen primitives, simulator shell, device preview

**Complexity: M.** Depends on M0.

**Objective.** Establish the `ScreenState` contract and the single `DeviceScreen` implementation, then wrap it in the simulator shell and in the device-preview route. Fixture data only — no engine, no storage.

**User-visible outcome.** `/` looks like the physical Decision Box: bezel, glowing purple button, status indicator with a text label, a square display cycling standby phrases, and a mode menu where unimplemented modes refuse in the Box's voice. `/device` shows the same display at exactly 480×480 with a picker for all seven screen states. The project stops looking like a web app and starts looking like the object.

**Affected areas.** `core/domain/types.ts` (`ScreenState`, `BoxVerdict`, `Mood`), `core/narrate/phrases.it.ts` (standby lines only), `ui/screens/*`, `ui/box/*`, `ui/device/mood-map.ts`, `app/page.tsx`, new `app/device/page.tsx`, `app/globals.css`.

**Tasks, in order.**
1. Declare `ScreenState`, `BoxVerdict`, `Mood` and `BoxMode` in `core/domain/types.ts` exactly as specified in technical-spec §4.3. Serialisable only.
2. Add `DISPLAY_SIZE = 480` as a single exported constant (decision O1).
3. Build `ui/screens/frame.tsx`: a fixed logical `DISPLAY_SIZE` viewport with a `--box-scale` custom property, so the same screen renders scaled in the simulator and at 1× in the preview.
4. Build `ui/screens/device-screen.tsx` dispatching on `state.kind` to one component per variant: standby, menu, thinking, verdict, resurrection, buried, error. Props in, no callbacks, no app state, no routing.
5. Write standby phrase data and the disabled-mode refusal lines in `core/narrate/phrases.it.ts`.
6. Build `ui/box/box-shell.tsx`: bezel, glow, purple button, knob affordance, status indicator with a text label. Keyboard-operable: the button is a real `<button>`, menu navigation uses arrow keys plus Enter, focus is visible.
7. Wire `app/page.tsx` to local component state over fixture screen states (standby rotation, menu navigation). No persistence.
8. Build `app/device/page.tsx`: `<BoxFrame scale={1}>` plus a fixture picker covering every variant, no dashboard chrome.
9. Add `ui/device/mood-map.ts` mapping `Mood` → LED/effect names, imported only by device-facing code.
10. Apply glow, scanline and flicker effects under `motion-safe:` variants.

**Verification.**
- `device-screen.test.tsx`: every `ScreenState` variant renders its required text; disabled menu items render as disabled. Proves the device contract is fully renderable.
- Manual visual pass: `/device` at 1× looks like a real panel; `/` reads as a physical object; 360 px / 768 px / 1440 px all hold; with `prefers-reduced-motion: reduce` nothing animates; body text contrast measured ≥ 4.5:1; the whole page traversable by keyboard with visible focus.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.

**Completion criteria.** AC-4, AC-5, AC-6, AC-7, AC-8, AC-9. Plus the structural check: `ui/screens/**` imports nothing from `engine/`, `persistence/` or `ui/state/`.

**Explicitly deferred.** Real verdicts, storage, the console input, any analysis. Standby's `lastVerdictHeadline` renders from fixture data.

---

## M2 — Burial: thought → grave with an epitaph, persisted

**Complexity: L** (the largest milestone, and the product's heart). Depends on M1 for `ScreenState` and the screens.

**Objective.** The complete vertical slice: normalization, the Italian lexicon, classification, epitaphs, the rule analyser, the narrator, grave creation, the local repository with its failure handling, the engine's propose/confirm use cases, the console input, and the cemetery archive and detail views.

**User-visible outcome.** The user writes a rumination in the console, the Box thinks, proposes a grave (summary, type, micro-action, epitaph), the user edits and confirms, and the display shows the burial. The grave survives a reload, appears in `/cemetery`, and opens at `/cemetery/[id]`.

**Affected areas.** `core/thought/*`, `core/cemetery/grave.ts`, `core/narrate/*`, `persistence/*`, `engine/*`, `ui/state/*`, `ui/dashboard/*`, `app/page.tsx`, new `app/cemetery/page.tsx` and `app/cemetery/[id]/page.tsx`.

**Tasks, in order.**
1. `core/domain/rng.ts` (`Rng`, `mulberry32`, `hashSeed`) and `core/domain/ids.ts`.
2. `core/thought/stopwords.it.ts` and `core/thought/stem.ts` (suffix table + truncation).
3. `core/thought/normalize.ts` → `NormalizedThought` (without themes yet).
4. `core/thought/lexicon.it.ts`: roughly 12 themes, each with `kind`, patterns (single-word and multiword), an optional micro-action template, and epitaph templates. Keep it small and real; it is data.
5. Wire theme detection into `normalize.ts` (or a `themes.ts` used by it).
6. `core/thought/classify.ts`: `deriveType(themes)` by fixed priority, `actionable`, `microAction`, `summary`.
7. `core/thought/epitaph.ts`: deterministic template selection seeded by `hashSeed(id)`.
8. `core/thought/analyzer.ts`: the `ThoughtAnalyzer` port and `createRuleAnalyzer()` (async signature, synchronous body).
9. `core/narrate/phrases.it.ts` + `narrator.ts`: `createLocalNarrator()` covering the `buried` and `refused` outcomes.
10. `core/narrate/screen.ts`: `BoxVerdict` → `ScreenState` projection.
11. `core/cemetery/grave.ts`: `buryThought(analysis, {id, now})` → `Grave`.
12. `persistence/storage.ts`, `local-storage.ts`, `memory-storage.ts`.
13. `persistence/schema.ts` + `codec.ts`: envelope, `CURRENT_SCHEMA_VERSION = 1`, an empty migration map, `parseEnvelope` returning a `Result`.
14. `persistence/cemetery-repo.ts`: load-once + write-through, quarantine on corruption, read-only on a newer schema, honest failure on write errors, `status()`.
15. `engine/engine.ts`: `createBoxEngine` with `proposeBurial` (matcher not yet wired — M3), `confirmBurial` applying user edits, `listGraves`, `getGrave`.
16. `ui/state/box-provider.tsx` + `use-box.ts`: `'use client'`, `useReducer`, engine construction in a mount effect, `status: "loading" | "ready" | "read-only" | "error"`.
17. `ui/dashboard/console.tsx`: textarea, submit, the proposal panel with an editable micro-action and epitaph, confirm/abandon. In-voice refusal for empty and over-long input.
18. Wire `app/page.tsx`: console + box, with the screen state driven by real app state (standby → thinking → buried).
19. `app/cemetery/page.tsx`: tombstone list newest-first, type filter, in-voice empty states.
20. `app/cemetery/[id]/page.tsx`: full grave detail plus the burial timeline. Remember `params` is a `Promise` in Next 16. In-voice not-found for unknown ids.
21. Add `@playwright/test` (`pnpm add -D @playwright/test` then `pnpm exec playwright install --with-deps chromium`), add `playwright.config.ts` with a `webServer` running the production build (`pnpm build && pnpm start`, per the Next 16 testing guide), add an `e2e` script, and write `burial.spec.ts` and `corrupt-state.spec.ts`. Keep e2e out of the Vitest projects — `pnpm test` must stay fast.

**Verification.** All node-project tests from technical-spec §9 for `normalize`, `lexicon`, `classify`, `epitaph`, `grave`, `narrator`, `codec`, `repository`, `engine`; the jsdom test `console-input.test.tsx`; Playwright `burial.spec.ts` (write → grave → reload → still there) and `corrupt-state.spec.ts` (seeded corrupt storage → profanation screen + quarantine key). Then `typecheck`, `lint`, `build`. Manual: bury three real thoughts of different kinds and read what the Box says — if the epitaphs are boring, the lexicon needs content, not code.

**Completion criteria.** AC-10 through AC-16, AC-23, AC-24, AC-25, AC-26, AC-27, AC-28.

**Explicitly deferred.** Matching of any kind (M3), voice (M4), Chaos/Rational (M5), banishment, export/import, grave notes, history.

---

## M3 — Resurrection detection v1: the accusation

**Complexity: M.** Depends on M2 (graves must exist and persist).

**Objective.** Similarity scoring, the three tiers, dig recording, auto-banishment, and the resurrection and suspicion screens. **This closes the stated product milestone.**

**User-visible outcome.** Burying something close to an existing grave triggers *"Riesumazione rilevata."* with the old epitaph and the dig count, and creates no new grave. Burying something thematically related raises a suspicion the user confirms or denies. Three digs and the Box banishes the thought. The grave detail page shows the whole dig timeline.

**Affected areas.** `core/cemetery/similarity.ts`, `matcher.ts`, `lexical.ts`, `core/cemetery/grave.ts` (`recordDig`, `banish`), `core/narrate/*`, `engine/engine.ts`, `ui/screens/resurrection.tsx`, `ui/dashboard/*`, `app/cemetery/[id]/page.tsx`.

**Tasks, in order.**
1. `core/cemetery/similarity.ts`: `trigrams`, `dice`, `jaccard`, with empty-input guards.
2. `core/cemetery/matcher.ts`: `GraveDigest`, `MatchCandidate`, `MatchReason`, the `ResurrectionMatcher` port, `TIERS`, `tierOf`.
3. `core/cemetery/lexical.ts`: `createLexicalMatcher()` implementing the exact formula in technical-spec §6.3, including the shared-token-or-theme gate, returning the top candidates with reasons.
4. Build the fixture corpus: ~15 Italian pairs with their expected tiers, including the two flagship pairs from the product spec and at least three that must **not** match.
5. `recordDig(grave, dig)` and `banish(grave)` in `core/cemetery/grave.ts`; auto-banish at the third dig (decision O2).
6. Extend the narrator with `resurrection` and `suspicion` outcomes, naming shared words or themes from `MatchReason` (AC-22) and escalating on banishment.
7. Wire the matcher into `engine.proposeBurial` (tiering, candidate selection) and add `engine.confirmDig` and `engine.banishGrave`.
8. Build `ui/screens/resurrection.tsx` and the suspicion prompt (dashboard-side yes/no, since it is a question, not a display state).
9. Denial path: continue the burial so the thought becomes its own grave. Store nothing about the denial (product-spec F2) — no field is added to `Grave` for it.
10. Add the dig timeline to `app/cemetery/[id]/page.tsx`; render `banished` distinctly in the list and the detail.
11. Playwright `suspicion.spec.ts`; extend `burial.spec.ts` through the resurrection path.

**Verification.** `similarity.test.ts`; `lexical-matcher.test.ts` against the full fixture corpus (**the quality gate for this milestone** — every pair in its expected tier); `grave.test.ts` extended for digs and auto-banishment; `narrator.test.ts` extended for both new outcomes; `engine.test.ts` extended (a resurrection creates no grave and appends exactly one dig); Playwright `burial.spec.ts` + `suspicion.spec.ts`. Then `typecheck`, `lint`, `build`. Manual: bury five real ruminations across two sessions and check whether the accusations feel earned — tune `TIERS` and the lexicon, not the architecture.

**Completion criteria.** AC-17 through AC-22.

**Explicitly deferred.** Embeddings and semantic similarity (D5 — the port is in place and `matcherId` is recorded on every dig, so nothing here has to be rewritten), manual exhumation, grave notes, "turn into a task".

> **At the end of M3 the product exists.** Everything below is expansion, and each milestone can be reordered or dropped without harming the core.

---

## M4 — Voice input (progressive enhancement)

**Complexity: S–M.** Depends on M2 (a text field to fill). Independent of M3.

**Objective.** Dictation into the console where the browser supports it, and complete silence where it does not.

**User-visible outcome.** Where recognition exists, a microphone affordance appears; press to talk, *"Il cimitero sta ascoltando."*, the transcript lands in the textarea as editable text. Everywhere else, nothing appears and nothing breaks.

**Affected areas.** `ui/voice/use-voice-input.ts`, `ui/dashboard/console.tsx`, `ui/screens/thinking.tsx` (a listening presentation), `core/narrate/phrases.it.ts`.

**Tasks, in order.**
1. `use-voice-input.ts`: an injectable recognition factory, feature detection in a mount effect (never at module scope), `lang: "it-IT"`, `interimResults: true`, `continuous: false`.
2. Map every error code (`not-allowed`, `service-not-allowed`, `no-speech`, `network`, `audio-capture`) to in-voice copy.
3. Render the microphone affordance only when `status !== "unsupported"`; keep the textarea as the primary input, always.
4. Show interim transcript live; never auto-submit.
5. Add the in-UI note that recognition is cloud-based where it is (technical-spec §7).
6. Add a listening state to the box display.

**Verification.** `use-voice-input.test.tsx` against a fake recognition object: unsupported detection, transcript accumulation, each error mapping, clean `stop()`. Manual: live dictation in Chrome and in Safari; denied permission degrades in-voice; in Firefox no microphone appears and burial still works end to end by keyboard.

**Completion criteria.** AC-29, AC-30.

**Explicitly deferred.** Audio recording or upload, server-side transcription, wake words, `processLocally` / on-device language packs, voice output.

---

## M5 — Chaos and Rational

**Complexity: M.** Depends on M1 (verdict screens) and M2 (narrator, engine, provider).

**Objective.** The two decision modes, flowing through the same outcome → narrate → screen pipeline as the cemetery, proving the pipeline generalises.

**User-visible outcome.** `/modes/chaos` and `/modes/rational` produce narrated verdicts on the box display. Chaos gets sassier as the user rejects results; Rational names the two criteria that decided it. Any verdict can be buried in the cemetery.

**Affected areas.** `core/modes/chaos.ts`, `core/modes/rational.ts`, `core/domain/types.ts` (`Option`, `ScoredOption`, `CriterionId`), `core/narrate/*`, `engine/engine.ts`, new `app/modes/chaos/page.tsx` and `app/modes/rational/page.tsx`, `ui/box/box-shell.tsx` (menu enablement).

**Tasks, in order.**
1. `Option`, `ScoredOption`, `CriterionId` types and the criteria set (time, cost, urgency, energy, usefulness, consequences, deadline pressure).
2. `chooseChaos(options, rng)` — injected `Rng`, no `Math.random()` in the module.
3. `scoreOptions(options, weights)` — weighted sum over 1–5 inputs, deterministic tie-break, `decisiveCriteria` = the two largest contributions to the winner's margin.
4. Extend the narrator for both modes, including the rejection-count tone shift at three.
5. Add the engine use cases; keep the session rejection counter in provider state (it is not persisted — no history yet).
6. Build both route UIs (option list, 1–5 sliders, verdict, post-verdict actions: accept / reject / re-roll / bury this decision).
7. Enable those menu entries in the box shell.

**Verification.** `chaos.test.ts` (uniformity over a seeded generator, reproducibility, the tone shift at the third rejection) and `rational.test.ts` (ranking, `decisiveCriteria`, deterministic ties); a jsdom test that rejecting three times changes the rendered verdict; manual pass over both flows.

**Completion criteria.** AC-31, AC-32, and the pipeline check: neither mode adds a field to `BoxVerdict` or a branch to `DeviceScreen` beyond the existing `verdict` state.

**Explicitly deferred.** Intervention, No Excuses, Biased (D3 — each needs Settings for thresholds and the hourly rate), persisted decision history.

---

## M6 — History, Stats, Settings, export/import

**Complexity: M–L.** Depends on M5 (there must be verdicts worth logging).

**Objective.** Make the Box usable over time, and exercise the schema-migration mechanism for real.

**User-visible outcome.** `/history` lists past verdicts and how often the user obeyed them (*"Hai chiesto 17 verdetti e ne hai rispettati 3."*), `/stats` is a cursed report rather than a business dashboard, `/settings` configures sarcasm level, standby phrases, Rational weights and voice, and the whole cemetery exports to and imports from a JSON file.

**Affected areas.** `persistence/schema.ts` (**v2**: adds `settings` and `verdicts`), a new migration, `engine/engine.ts`, new `app/history`, `app/stats`, `app/settings` routes, plus the reintroduction of emotional weight as an optional field.

**Key tasks.** Envelope v2 with a real migration from v1 (defaults for `settings`, empty `verdicts`); a verdict log with accept/reject outcomes; the three routes; export to a downloaded file and import through `parseEnvelope` with an explicit destructive-overwrite confirmation.

**Verification.** A migration test proving a v1 envelope loads into v2 without data loss and that a v2 envelope is untouched; an import test rejecting a malformed file without touching the existing cemetery; a round-trip export → import → identical cemetery test; per-route jsdom tests for the empty states.

**Completion criteria.** A v1 cemetery migrates silently; export → wipe → import restores everything; settings actually change the Box's behaviour (sarcasm affects narration, weights affect Rational).

---

## Deferred phases (not planned in detail — deliberately)

Detailing these now would be guessing. Each gets its own planning pass when its prerequisite lands.

| Phase | Contents | Prerequisite | Why not now |
|---|---|---|---|
| **P7 — Intervention / No Excuses / Biased** | Purchase interrogation with the hourly-rate conversion and a waiting list; the most-postponed-task selector; the coin-flip relief/disappointment trick | M6 Settings | Each needs configured thresholds; and the MVP must not carry five half-modes |
| **P8 — AI analyser** | LLM normalisation, classification, epitaphs, micro-actions behind `ThoughtAnalyzer`, with a fallback to the rule analyser | M3 + a real corpus of graves | Needs a corpus to be evaluated against, and introduces the first backend requirement |
| **P9 — Semantic resurrection matching** | Embeddings and similarity search behind `ResurrectionMatcher`, tuned against collected `confirmedByUser` digs | P8 (or a standalone embedding endpoint) | The port and the labelled data are already being produced by M3 |
| **P10 — Backend and sync** | Route handlers, a database, an `HttpCemeteryRepository`, optional auth | An actual second device or a real need to leave the browser | Local-first works, and a backend that exists before the device is scaffolding for nobody |
| **P11 — ESP32 device** | A `ScreenState` transport, a firmware renderer, encoder / button / LED / buzzer via `mood-map` | P10 and the physical panel | Out of this project's scope by instruction; the MVP only protects the contract |

---

## Cross-milestone standing rules

1. Every milestone ends green on `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.
2. No milestone adds a dependency that is not named in its task list. New dependencies are a plan change, not an implementation detail.
3. No `core/**` module may import React, Next, `engine/`, `persistence/` or `ui/` — enforced by lint from M0 onward.
4. `ScreenState` stays serialisable: no functions, no React nodes, no class instances. This is the device contract.
5. Any new Box screen is added to `DeviceScreen`, to `/device`'s fixture picker, and to `device-screen.test.tsx` in the same change. Screens never fork.
6. Box copy lives in `core/narrate/phrases.it.ts` and the lexicon, never inline in components.
7. Tests assert behaviour, invariants and determinism — never an exact sarcastic sentence.
8. When framework behaviour is in question, read `node_modules/next/dist/docs/` (per `AGENTS.md`) rather than assuming; Next 16 differs from earlier versions in typed routes, async `params`, Turbopack defaults and the removal of `next lint`.
