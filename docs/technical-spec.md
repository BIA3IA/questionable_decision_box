# Technical Spec — Decision Box web application

Scope: **how** the web application is built. Product behaviour and acceptance criteria live in [product-spec.md](./product-spec.md) (referenced here as AC-n). Implementation order lives in [roadmap.md](./roadmap.md).

---

## 1. Repository findings

Inspected on 2026-09-02. **This is a greenfield application**: an untouched `create-next-app` scaffold with no Decision Box code, no components, no tests and no domain models. There is nothing to restructure and nothing to migrate.

| Aspect | Finding |
|---|---|
| Framework | Next.js **16.3.4**, App Router (`app/`), Turbopack is the default for both `next dev` and `next build` in 16 |
| React | **19.2.8** (`react`, `react-dom`) — React 19.2 features available: View Transitions, `useEffectEvent`, `Activity` |
| TypeScript | **5.9.3**, `strict: true`, `noEmit`, `moduleResolution: bundler`, path alias `@/* → ./*` |
| Styling | Tailwind CSS **4.3.3** via `@tailwindcss/postcss`; CSS-first config — `@import "tailwindcss"` + `@theme` in `app/globals.css`. No `tailwind.config.*` file and none needed |
| Routes | Only `/`. `.next/types/routes.d.ts` is generated automatically: typed routes are on by default, `LayoutProps<"/">` / `PageProps<"/route">` are globals, and `params` is a **Promise** (async request APIs) |
| Existing components | None. `app/page.tsx` is the Vercel starter page, `app/layout.tsx` loads `Geist` + `Geist_Mono` via `next/font/google` |
| Styling state | `app/globals.css` still carries the starter light/dark `prefers-color-scheme` tokens and `font-family: Arial` on `body` |
| Assets | Only starter SVGs in `public/` (`next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`). No project assets, no icons, no fonts of our own |
| Tests | **None.** No test runner, no config, no test script |
| Lint / build | ESLint **9.39.5** flat config (`eslint.config.mjs`) extending `eslint-config-next/core-web-vitals` + `/typescript`. `next lint` was removed in 16; the `lint` script already calls `eslint` directly. No `typecheck` script yet |
| Data models | None |
| Package manager | **pnpm 11.5.1** (converted from the npm scaffold in M0, decision D-1). Node 24.13.1. Settings live in `pnpm-workspace.yaml`, which pnpm 11 reads instead of a `pnpm` field in `package.json` |
| Repo instructions | `CLAUDE.md` imports `AGENTS.md`. `AGENTS.md` is generated and rewritten by `next dev` (`node_modules/next/dist/server/lib/generate-agent-files.js` — verified present) and instructs agents to read `node_modules/next/dist/docs/` before writing framework code. Committing its regenerated content alongside work keeps the tree clean |
| Git | Branch `main`, one commit (`Initial commit from Create Next App`), clean tree; `docs/` is currently untracked |

Version-sensitive facts confirmed from the bundled Next 16 docs and the vendor docs, not from memory:

- Next 16 requires Node ≥ 20.9 and targets Chrome/Edge/Firefox 111+, Safari 16.4+. That browser floor is the baseline this app is designed against.
- Vitest **4.1.11** is current; `test.projects` is the documented replacement for per-glob environments, `jsdom` remains a supported environment, and `vitest/jsdom` provides the TS globals.
- React Testing Library **16.3.3** / `@testing-library/dom` 10.4.1 / `@testing-library/jest-dom` 7.0.1 / `@testing-library/user-event` **14.6.6** / `jsdom` 30.0.1 / `@vitejs/plugin-react` 6.1.1 / `@playwright/test` 1.62.1.
- Installed in M0, with two corrections found in the process: `user-event` is pinned to **14.6.6** rather than the latest 14.6.7, which was published the same day and tripped this machine's pnpm release-age policy; and `vite-tsconfig-paths` is **not used** — Vitest 4 bundles Vite 8, which resolves tsconfig paths natively via `resolve.tsconfigPaths: true` and warns that the plugin is redundant.
- The React Compiler is stable-but-off-by-default in Next 16 and requires Babel. **Not enabled** — it would add build time and a dependency for no MVP benefit.

### Consequences for the plan

1. There is no legacy to respect, so layering can be correct from the first commit — this is the cheapest moment to enforce "domain logic knows nothing about React".
2. The starter light/dark theme must be replaced by a **single fixed dark theme**. That is also a technical simplification: with no theme preference read from storage before paint, the app has no flash-before-hydration problem and needs none of the inline-script workarounds Next documents for that case.
3. All Decision Box state is client-side. The pages that read it are Client Components; the domain layer must therefore never touch `window` at module scope, or Turbopack's server render will break.
4. **pnpm is the package manager** (decision D-1, confirmed). The scaffold's `package-lock.json` is converted in M0 — before any dependency is added, which is the only moment the switch is free. Next.js supports pnpm first-class (`create-next-app` offers it), and pnpm's strict non-hoisted `node_modules` is a feature here: it would surface exactly the kind of accidental transitive import this layered design is trying to avoid. If a package ever breaks under strict linking, fix the missing peer dependency rather than setting `node-linker=hoisted`. One consequence surfaced immediately: `pnpm` blocks dependency install scripts until they are allowed, and `eslint-config-next` needs one — `unrs-resolver`, the native resolver behind `eslint-import-resolver-typescript`, whose install script selects the platform napi binding. Without it `pnpm lint` cannot run at all. It is allowed explicitly in `pnpm-workspace.yaml` (`allowBuilds`), which is the pnpm 11 home for that setting and is narrower than approving every build.

---

## 2. Selected architecture

Four layers, thin, plain TypeScript modules and functions. No classes beyond none, no DI container, no event bus, no service locator, no state-machine library.

```
app/                      Next routes. Thin. Compose UI, own no logic.
  layout.tsx              html lang="it", fonts, global chrome
  page.tsx                Box Simulator  (server shell → client island)
  cemetery/page.tsx       Cemetery archive
  cemetery/[id]/page.tsx  Grave detail
  device/page.tsx         Device preview at display resolution

core/                     PURE DOMAIN. No React. No Next. No window. No storage. No I/O.
  domain/types.ts         Grave, NormalizedThought, ThoughtAnalysis, BoxVerdict, ScreenState, DecisionOutcome…
  domain/ids.ts           createId(seed) — injected, deterministic in tests
  domain/rng.ts           Rng type + mulberry32 seeded generator + hashSeed(string)
  thought/normalize.ts    text → NormalizedThought
  thought/stopwords.it.ts Italian stopword list
  thought/stem.ts         suffix-stripping + truncation
  thought/lexicon.it.ts   theme definitions: patterns, kind, micro-action, epitaph templates
  thought/classify.ts     themes → type, actionability, micro-action
  thought/epitaph.ts      deterministic epitaph selection
  thought/analyzer.ts     ThoughtAnalyzer port + createRuleAnalyzer()
  cemetery/grave.ts       buryThought(), recordDig(), banish() — pure transitions
  cemetery/similarity.ts  dice(), jaccard(), trigrams()
  cemetery/matcher.ts     ResurrectionMatcher port + tiering + thresholds config
  cemetery/lexical.ts     createLexicalMatcher() — the v1 implementation
  modes/chaos.ts          (M5)
  modes/rational.ts       (M5)
  narrate/narrator.ts     Narrator port + createLocalNarrator()
  narrate/phrases.it.ts   phrase banks, keyed by mode + mood + tier
  narrate/screen.ts       BoxVerdict → ScreenState projection

engine/                   APPLICATION LAYER. Use cases. Ports injected, no React.
  engine.ts               createBoxEngine({ repo, analyzer, matcher, narrator, clock, ids })
  types.ts                BurialProposal, BurialResult, DigResult

persistence/              ADAPTERS. Browser-specific, no domain rules.
  storage.ts              KeyValueStorage port
  local-storage.ts        createLocalStorageAdapter()
  memory-storage.ts       createMemoryStorage() — tests, SSR safety
  schema.ts               CURRENT_SCHEMA_VERSION, StateEnvelope, migrations
  codec.ts                parseEnvelope(unknown) → Result<StateEnvelope, StateError>
  cemetery-repo.ts        createCemeteryRepository(storage) → CemeteryRepository

ui/
  screens/                DEVICE-GRADE PRESENTATION. Props in, pixels out. No hooks into app state.
    device-screen.tsx     ScreenState → the whole display. The single source of screen truth.
    standby.tsx menu.tsx thinking.tsx verdict.tsx resurrection.tsx buried.tsx error.tsx
    frame.tsx             fixed logical 480×480 viewport + scaling wrapper
  box/                    SIMULATOR SHELL (bezel, button, knob, status light) — wraps DeviceScreen
  dashboard/              Dashboard chrome: console input, grave cards, filters, timeline
  state/box-provider.tsx  'use client' — the only place React state meets the engine
  state/use-box.ts        useBox() selector hook
  voice/use-voice-input.ts (M4) SpeechRecognition wrapper
  device/mood-map.ts      Mood → LED/effect mapping. Device-only. Never imported by core.
```

### Why this and not something smaller

A single `lib/` folder would work for burial alone, but three of the product's stated futures (AI analyser, semantic matcher, physical device) are *replacements of one layer*. The boundaries above are the minimum that make each replacement a one-file swap. `engine/` exists because the burial use case is a five-step orchestration (analyse → match → tier → narrate → persist) that must not live in a component, and because a future device HTTP handler needs to call the same use case a button click calls.

### Why this and not something bigger

- No state-management library: a single `useReducer` + context holds a list of graves and one screen state. Zustand/Redux would add a dependency to manage under 10 fields.
- No state-machine library: the box's screen states are a discriminated union produced by the engine, not a chart with guards and parallel regions. If mode flows later grow real concurrency, revisit — an explicit `ScreenState` union is already the useful half of a machine.
- No validation library: the persisted envelope has one shape; a hand-written narrow validator with tests is smaller than adding and pinning a dependency.
- No `class`, no interfaces implemented by classes: ports are TypeScript object types; implementations are factory functions returning object literals of closures.

### Enforcing the React boundary mechanically

`eslint.config.mjs` gets one scoped rule so the boundary is verified rather than merely intended (AC-3):

```js
{
  files: ["core/**/*.ts"],
  rules: { "no-restricted-imports": ["error", { patterns: [
    "react", "react-dom", "react/*", "next", "next/*",
    "@/persistence/*", "@/ui/*", "@/app/*", "@/engine/*"
  ]}]}
}
```

`core/` is additionally forbidden from touching `window`/`localStorage`/`Date.now()`/`Math.random()` at module scope; time and randomness arrive as injected `clock` and `rng` (which is also what makes narration and epitaphs testable).

---

## 3. Component boundaries

Three presentation tiers, and the rule that keeps them from merging:

| Tier | Knows about | Never knows about |
|---|---|---|
| `ui/screens/**` | A single `ScreenState` value passed as a prop | App state, the engine, storage, routing, the simulator bezel |
| `ui/box/**` | `ScreenState` + simulator affordances (button, knob, status light) | Storage, the analyser, the matcher |
| `ui/dashboard/**` | `useBox()`, routing, forms | Rule internals — it calls engine use cases only |

**Simulator / device-preview de-duplication (AC-6, AC-7).** `DeviceScreen` is the only implementation of the display. It takes `ScreenState` and renders inside `<BoxFrame>`, a wrapper that establishes a fixed logical viewport of `DISPLAY_SIZE` (480×480, one exported constant — decision O1) and scales it with a CSS custom property. Two consumers:

- `/` mounts `<BoxShell>` → bezel, glow, purple button, knob, status label → `<BoxFrame><DeviceScreen state={state}/></BoxFrame>`, driven by live app state.
- `/device` mounts `<BoxFrame scale={1}><DeviceScreen state={picked}/></BoxFrame>` with a fixture picker and no chrome.

`ScreenState` is a plain serialisable union — strings, numbers, arrays, no React nodes, no functions, no class instances. That is the property that makes it the future device wire format (R12): the same JSON a firmware renderer will consume. Screens render real DOM text rather than canvas, so the display is accessible (R14) and the eventual firmware port is a text-layout problem, not an image problem.

Interactive affordances belong to the shell, not the screen: `DeviceScreen` renders no buttons and fires no callbacks. Menu selection is expressed as `selectedIndex` in the state; the shell owns the keyboard handling and the click targets.

---

## 4. Domain models and contracts

TypeScript below is the contract, not a sketch. Field-by-field justification follows each model.

### 4.1 Thought analysis

```ts
export type ThemeKind = "domain" | "temporal" | "self-punishment";

export type ThemeId =
  | "studio" | "lavoro" | "acquisto" | "progetto" | "relazioni" | "corpo" | "sonno"
  | "ritardo" | "irreversibile"
  | "autocondanna" | "vergogna" | "ansia" | "rimpianto";

export type ThoughtType =
  | "rimuginio" | "impulso" | "acquisto" | "progetto"
  | "studio" | "vergogna" | "ansia" | "rimpianto" | "altro";

export type NormalizedThought = {
  originalText: string;   // verbatim, never rewritten — it is the user's sentence
  normalizedText: string; // lowercased, de-accented, punctuation-stripped
  tokens: string[];       // content tokens: stopwords removed, stemmed, deduped, sorted
  themes: ThemeId[];      // lexicon hits, deduped, sorted
};

export type ThoughtAnalysis = {
  thought: NormalizedThought;
  type: ThoughtType;         // single headline label, derived from themes by fixed priority
  actionable: boolean;       // true iff some matched theme carries a micro-action template
  microAction: string | null;
  epitaph: string;           // frozen onto the grave at burial
  summary: string;           // the "frase normalizzata": how the Box restates the thought
};

export type ThoughtAnalyzer = {
  readonly id: string;                               // "rule-it-v1"
  analyze(text: string): Promise<ThoughtAnalysis>;
};
```

`themes` and `tokens` are **sorted** so equality and snapshots are stable. `type` is derived, not stored twice: `deriveType(themes)` walks a fixed priority list, so it is reproducible and testable in isolation. The analyser port is **async** even though the v1 rules are synchronous — the AI replacement (D4) will do network I/O, and callers must already be written to await (R13).

The analyser owns *grave-persistent* text (`epitaph`, `microAction`, `summary`). The narrator owns *ephemeral* text (verdict lines). That split is what lets phrase banks change freely without rewriting history.

### 4.2 Grave

```ts
export type GraveId = string;
export type GraveState = "buried" | "banished";

export type MatchReason =
  | { kind: "token";  shared: string[] }
  | { kind: "trigram"; overlap: number }
  | { kind: "theme";  shared: ThemeId[] };

export type Dig = {
  at: string;                 // ISO 8601 UTC
  text: string;               // what the user wrote when they dug
  score: number;              // 0..1
  tier: "suspicion" | "resurrection";
  matcherId: string;          // provenance: "lexical-v1" today, "embed-v1" later
  reasons: MatchReason[];
  confirmedByUser: boolean;   // true when the user answered "yes, same thing" on a suspicion
};

export type Grave = {
  id: GraveId;
  originalText: string;
  normalizedText: string;   // stored, not recomputed: matching must not depend on today's normalizer version
  tokens: string[];         // stored for the same reason
  themes: ThemeId[];
  type: ThoughtType;
  summary: string;
  epitaph: string;
  actionable: boolean;
  microAction: string | null;
  buriedAt: string;         // ISO 8601 UTC
  state: GraveState;
  digs: Dig[];
};
```

Required vs derived:

- **Required from the user:** `originalText` only. Everything else is derived at burial or corrected by the user in the proposal step.
- **Derived and frozen:** `normalizedText`, `tokens`, `themes`, `type`, `summary`, `epitaph`, `actionable`, `microAction`, `buriedAt`, `id`.
- **Derived at read time, never stored:** dig count (`digs.length`), trigrams (recomputed on demand — cheap, and storing them would double the record size), any display formatting.
- **Deliberately absent:** emotional weight (no MVP behaviour reads it), notes, `exhumed`/`temporary` states, tags beyond themes, attachments, audio. Each would be an additive optional field or a widened union later, so omitting them now costs nothing.

Storing `normalizedText`/`tokens` alongside the original is redundancy on purpose: a future normalizer change must not silently alter what old graves match, and re-normalising the whole cemetery on every keystroke is wasteful. When the normalizer changes, a schema migration re-derives them explicitly.

### 4.3 Outcomes, verdicts and screen states — the refined `BoxResult`

The historical `BoxResult` (`{title, message, mode, mood, microAction?, epitaph?, ledEffect?}`) is kept in spirit and split in three, because it currently conflates three different lifetimes:

| Problem in `BoxResult` | Resolution |
|---|---|
| Mixes *what happened* with *how it is spoken* — history and statistics need the former, the display needs the latter | `DecisionOutcome` (data) → `narrate()` → `BoxVerdict` (words) |
| `ledEffect` puts hardware in a type shared with the web UI | `mood` is the only affect field; `ui/device/mood-map.ts` maps mood → LED/effect, device-side only |
| `microAction?` / `epitaph?` are optional because they only apply to cemetery results | Cemetery-specific data lives on the outcome; the verdict carries them only when narrating a cemetery outcome |
| No identity or timestamp, so nothing can reference a verdict | `BoxVerdict` has `id` and `createdAt` |
| Nothing was renderable by a device without React | `ScreenState`, serialisable, is the device contract |

```ts
export type BoxMode = "chaos" | "rational" | "intervention" | "no-excuses" | "biased" | "cemetery";
export type Mood = "neutral" | "judging" | "graveyard" | "warning" | "glitch";

export type DecisionOutcome =
  | { mode: "cemetery"; kind: "buried"; grave: Grave }
  | { mode: "cemetery"; kind: "resurrection"; input: NormalizedThought; grave: Grave;
      candidate: MatchCandidate; digCount: number; banished: boolean }
  | { mode: "cemetery"; kind: "suspicion"; input: NormalizedThought; grave: Grave;
      candidate: MatchCandidate; analysis: ThoughtAnalysis }
  | { mode: "cemetery"; kind: "refused"; reason: "empty" | "too-long" | "storage-failed" | "read-only" }
  // M5:
  | { mode: "chaos"; kind: "chosen"; chosen: Option; among: Option[]; rejections: number }
  | { mode: "rational"; kind: "scored"; ranked: ScoredOption[]; decisiveCriteria: CriterionId[] };

export type BoxVerdict = {
  id: string;
  createdAt: string;
  mode: BoxMode;
  mood: Mood;
  headline: string;              // "RIESUMAZIONE RILEVATA"
  lines: string[];               // 1–3 short lines, display-sized
  epitaph?: string;
  microAction?: string;
  ref?: { kind: "grave"; id: GraveId } | { kind: "option"; id: string };
};

export type Narrator = {
  readonly id: string;                                        // "local-it-v1"
  narrate(outcome: DecisionOutcome, ctx: VoiceContext): BoxVerdict;
};
export type VoiceContext = { seed: number; now: string; idOf: () => string };

export type ScreenState =
  | { kind: "standby"; line: string; lastVerdictHeadline?: string; graveCount: number }
  | { kind: "menu"; items: { id: string; label: string; enabled: boolean }[]; selectedIndex: number }
  | { kind: "thinking"; label: string }
  | { kind: "verdict"; verdict: BoxVerdict }
  | { kind: "resurrection"; verdict: BoxVerdict; epitaph: string; digCount: number; banished: boolean }
  | { kind: "buried"; verdict: BoxVerdict; epitaph: string; microAction: string | null }
  | { kind: "error"; code: string; message: string };
```

`narrate` is **synchronous and pure**: the same outcome plus the same seed yields the same words (AC-16). Phrase choice uses `seed = hashSeed(outcome-identity)` — for a grave, `hashSeed(grave.id)` — so the epitaph and the verdict never change on re-render or reload, without persisting a generator state.

### 4.4 Engine use cases

```ts
export type BurialProposal =
  | { kind: "new"; analysis: ThoughtAnalysis; verdict: BoxVerdict }
  | { kind: "suspicion"; analysis: ThoughtAnalysis; grave: Grave; candidate: MatchCandidate; verdict: BoxVerdict }
  | { kind: "resurrection"; grave: Grave; candidate: MatchCandidate; verdict: BoxVerdict }
  | { kind: "refused"; verdict: BoxVerdict };

export type BoxEngine = {
  proposeBurial(text: string): Promise<BurialProposal>;                       // reads only, persists nothing
  confirmBurial(p: Extract<BurialProposal, {kind:"new"|"suspicion"}>,
                edits?: { microAction?: string | null; epitaph?: string }): Promise<{ grave: Grave; verdict: BoxVerdict }>;
  confirmDig(graveId: GraveId, text: string, candidate: MatchCandidate,
             confirmedByUser: boolean): Promise<{ grave: Grave; verdict: BoxVerdict }>;
  listGraves(filter?: { type?: ThoughtType; state?: GraveState }): Promise<Grave[]>;
  getGrave(id: GraveId): Promise<Grave | null>;
  banishGrave(id: GraveId): Promise<Grave>;
};

export function createBoxEngine(deps: {
  repo: CemeteryRepository; analyzer: ThoughtAnalyzer; matcher: ResurrectionMatcher;
  narrator: Narrator; clock: () => Date; ids: () => string;
}): BoxEngine;
```

`proposeBurial` never writes. Every write is an explicit second call caused by a user action. On the **resurrection** tier there is no question to ask, so the client calls `confirmDig(grave.id, text, candidate, false)` as the immediate consequence of entering that screen; on the **suspicion** tier the same call is made with `true` only after the user answers yes. The read path therefore stays write-free in both cases, and `confirmedByUser` distinguishes "the Box caught you" from "you admitted it" in the grave timeline. That is what makes the propose → confirm ritual (O4) a property of the architecture rather than of a component's `useState`.

---

## 5. Persistence design

**Choice: `localStorage`, one key, one JSON envelope.** Justified by the data: a few hundred short text records, no blobs, no queries, no indexes, total size realistically under 200 KB against a ~5 MB budget. A synchronous store keeps the repository trivial and makes export/import a one-line `JSON.stringify`. IndexedDB is the documented upgrade path and becomes necessary only when audio or large corpora arrive; the `KeyValueStorage` port is the seam, and the repository's async surface means that swap does not reach the UI.

```ts
export type KeyValueStorage = {
  read(key: string): string | null;
  write(key: string, value: string): void;   // throws on quota / denied storage
  remove(key: string): void;
};

export const STATE_KEY = "qdb:v1:state";
export const QUARANTINE_PREFIX = "qdb:quarantine:";
export const CURRENT_SCHEMA_VERSION = 1;

export type StateEnvelope = { schemaVersion: number; graves: Grave[] };

export type CemeteryRepository = {
  all(): Promise<Grave[]>;
  byId(id: GraveId): Promise<Grave | null>;
  put(grave: Grave): Promise<void>;   // insert or replace by id
  status(): { mode: "ready" | "read-only"; note?: string };
};
```

The envelope contains **only** what v1 behaviour needs. No `settings`, no `verdicts` — adding them in v2 is a migration whose body is `{...state, schemaVersion: 2, settings: DEFAULTS}`, which is exactly the proof that the migration mechanism works. Reserving empty fields now would be speculative.

Implementation: the repository loads and validates once, keeps graves in memory, and writes the whole envelope through on each mutation (write-through, last-write-wins within a tab). Multi-tab reconciliation via the `storage` event is a non-goal.

### Load path and failure handling (R9, AC-26/27/28)

```
read(STATE_KEY)
 ├─ null                      → empty cemetery, mode "ready"          (first run)
 ├─ not JSON                  → quarantine + empty cemetery + error screen
 ├─ JSON, invalid shape       → quarantine + empty cemetery + error screen
 ├─ schemaVersion > CURRENT   → DO NOT WRITE. mode "read-only" + error screen
 ├─ schemaVersion < CURRENT   → run migrations in order, then validate; failure → quarantine
 └─ valid                     → mode "ready"
```

*Quarantine* copies the raw string to `qdb:quarantine:<ISO>` before anything else and only then clears `STATE_KEY`; corrupt data is never destroyed, so it can be inspected or hand-repaired. The newer-schema case must never overwrite: that is the one path that could silently destroy a real cemetery. `parseEnvelope` returns a `Result` rather than throwing, and validation is narrow and hand-written: `schemaVersion` is a number, `graves` is an array, and every grave has the required primitives with the union fields inside their allowed sets. Unknown extra fields are dropped, not rejected — that keeps forward reads from an older build non-destructive.

Write failures (quota exceeded, storage denied in private mode) surface as `{kind:"refused", reason:"storage-failed"}` and an in-voice failure screen. The engine does not return a grave it could not persist.

**Export/import** (deferred, D2) is `JSON.stringify(envelope)` to a downloaded file and `parseEnvelope` on the way back in — the format is already the export format, which is the point of using an envelope instead of one key per grave.

**Backend migration path** (D6): `CemeteryRepository` is already async. An HTTP implementation replaces `cemetery-repo.ts`; `graves` gain a server id and an `updatedAt` when sync exists. Nothing in `core/`, `ui/screens/` or the engine's signature changes.

---

## 6. Resurrection matching design

### 6.1 The interface (R13, the whole point)

```ts
export type GraveDigest = {              // the minimum a matcher needs; future embedding
  id: GraveId;                           // matchers extend this with a vector
  normalizedText: string;
  tokens: string[];
  themes: ThemeId[];
  state: GraveState;
  digCount: number;
};

export type MatchCandidate = { graveId: GraveId; score: number; reasons: MatchReason[] };

export type ResurrectionMatcher = {
  readonly id: string;                                                     // "lexical-v1"
  match(input: NormalizedThought, graves: readonly GraveDigest[]): Promise<MatchCandidate[]>;
};

export type Tier = "none" | "suspicion" | "resurrection";
export const TIERS = { resurrection: 0.55, suspicion: 0.32 };              // tunable in one place
export function tierOf(score: number): Tier;
```

Async on purpose (the semantic replacement is network-bound), returns a **ranked list with reasons** rather than a boolean, and takes a digest rather than a `Grave` so the matcher never depends on presentation fields. `matcherId` is recorded on every dig, so once a second matcher exists the two can be compared over real history.

### 6.2 Approaches considered

| Approach | Verdict |
|---|---|
| Exact / normalized string equality | Rejected: catches only literal repeats, which is the least interesting case |
| Keyword overlap (raw tokens) | Insufficient alone: Italian inflection breaks it (`studiato` vs `studiare`) |
| Token-set Dice/Jaccard after stopword removal + light stemming | **Kept** as the lexical core: cheap, explainable, strong on near-duplicates |
| Character-trigram Dice | **Kept** as a secondary signal: absorbs typos and morphology the stemmer misses |
| Levenshtein / edit distance | Rejected: sentence-length edit distance is dominated by length differences and says nothing about meaning |
| TF-IDF / BM25 over the cemetery | Rejected for v1: needs a corpus to be meaningful, and a cemetery of 5 graves has no useful document statistics |
| Theme tags from a hand-written Italian lexicon | **Kept, and decisive** — see below |
| Embeddings + cosine similarity | Deferred (D5). Requires a model or a service, i.e. exactly the infrastructure this MVP forbids |

**Why the lexicon is not optional.** The flagship product example pairs "Non ho studiato in tempo per l'esame." with "Ormai ho buttato via troppi giorni." These sentences share **no** content token and almost no trigrams. Every purely lexical technique scores that pair at ~0, so a lexical-only v1 would fail the feature the product is named for. A theme lexicon — hand-written Italian patterns grouped into themes, each theme tagged `domain` / `temporal` / `self-punishment` — connects them through the shared `ritardo` theme. It also earns its keep three more times: it classifies the thought type, it decides actionability, and it selects the epitaph template. One artefact, four jobs.

### 6.3 Scoring (v1, `lexical-v1`)

```
normalize(text):
  NFD → strip diacritics → lowercase → non-alphanumeric → space → collapse
tokens(text):
  split, drop Italian stopwords, drop length < 3, strip common suffixes
  (-are -ere -ire -ato -ata -ati -ate -endo -mente -zione -issimo …), truncate to 6, dedupe, sort
themes(text):
  lexicon patterns matched against normalizedText (multiword phrases) and against
  stemmed tokens (single words); dedupe, sort

lexical  = 0.60 * dice(tokens_a, tokens_b) + 0.40 * dice(trigrams_a, trigrams_b)
thematic = 1 - Π over shared themes t of (1 - weight(t))       // weights: domain .45, self-punishment .45, temporal .40
score    = min(1, max(lexical, thematic) + (lexical > 0.20 && thematic > 0.20 ? 0.15 : 0))
gate     : score is forced to 0 unless at least one token or one theme is shared
           (prevents trigram noise from producing phantom matches)

tier: score ≥ 0.55 → resurrection · ≥ 0.32 → suspicion · else none
```

`dice(A,B) = 2|A∩B| / (|A|+|B|)` over sets. Worked expectations, which are also the acceptance tests:

- Near-duplicate of an existing grave → high token Dice → **resurrection**, dig recorded automatically (AC-17).
- Shared `ritardo` theme only → `thematic = 0.40` → **suspicion**, the Box names the candidate grave and asks (AC-18).
- "Devo comprare il pane." against a study grave → no shared token, no shared theme → gate forces 0 → **none** (AC-19).

The suspicion tier is a product feature, not an apology for weak matching: the user's yes/no answer is stored as `confirmedByUser`, which accumulates a labelled dataset. When D5 arrives, the embedding matcher can be evaluated against real confirmations instead of guessed thresholds.

Weights and thresholds live in `core/cemetery/matcher.ts` as exported constants, covered by a fixture-corpus test (§9) rather than scattered as literals through the code.

### 6.4 Swapping in semantics later

`createEmbeddingMatcher({ embed, store })` implements the same `ResurrectionMatcher` type. `GraveDigest` gains an optional `vector`; the repository gains a place to cache vectors; `tierOf` thresholds are re-tuned against the collected confirmations. The engine, the provider, every screen and every dashboard component are untouched — that invariant is the reason the port returns scored candidates with reasons instead of a boolean, and the reason `matcherId` is on every dig.

---

## 7. Voice input approach

**Evidence gathered (2026-09):** `SpeechRecognition` is *not* Baseline — MDN records limited availability, and caniuse puts global support at ~87.5% with partial support everywhere it exists: Chrome 25+ (server-based recognition, so it needs a network connection and sends audio to a Google service), Safari 14.1+ desktop and iOS 14.5+, Chrome for Android, **no Firefox** (disabled by default), and unreliable Edge. The `webkitSpeechRecognition` prefix is still required in practice. Newer members (`processLocally`, `phrases`, `SpeechRecognition.available()` / `.install()` for on-device language packs) exist but are not widely available and are not part of this plan.

**Consequences.**

1. Voice is **progressive enhancement only** and belongs in M4, *after* the MVP product outcome is complete. The historical plan already ordered it that way, and the browser evidence confirms it: a Firefox user must never lose the ability to bury a thought.
2. Sending ruminations to a cloud recognition service is a privacy consideration worth stating plainly in the UI where recognition is cloud-based, given what this application records.
3. It requires a secure context, so testing dictation from a phone on the LAN needs HTTPS or a tunnel; `localhost` is fine on desktop.
4. `lang = "it-IT"`, `interimResults = true`, `continuous = false`, one utterance per press.

**Design.** `ui/voice/use-voice-input.ts` is a hook wrapping a small injectable recognition factory:

```ts
type VoiceStatus = "unsupported" | "idle" | "listening" | "error";
type VoiceInput = { status: VoiceStatus; transcript: string; interim: string;
                    error: VoiceErrorCode | null; start(): void; stop(): void };
```

Feature detection happens in an effect after mount (never at module scope — `window` does not exist during the server render), so the microphone affordance simply does not render where unsupported (AC-29). Recognition errors map to in-voice messages: `not-allowed` / `service-not-allowed` → permission refused, `no-speech` → "Il cimitero non ha sentito nulla.", `network` → cloud recognition unreachable, `audio-capture` → no microphone. The transcript lands in the textarea as ordinary editable text; nothing is submitted automatically (AC-30). No audio is recorded, stored or uploaded by us.

The hook's state transitions are unit-tested against a fake recognition object; the live path is manual verification (§9), because browser permission prompts and a cloud service are not automatable in a way that would be worth trusting.

---

## 8. Visual identity implementation

One fixed theme, defined once in `app/globals.css` with Tailwind v4's CSS-first `@theme` block (no `tailwind.config.*`, which v4 does not need):

`@theme static` rather than `@theme`: Tailwind v4 emits only the theme variables some utility already references, so a hand-written effect reaching for `var(--color-rot-bright)` would otherwise resolve to nothing. Verified in the compiled output during M0.

```css
@import "tailwindcss";
@theme static {
  --color-void: #050505;        /* matte black ground */
  --color-slab: #0d0b10;        /* panels, bezel */
  --color-glow: #a855f7;        /* purple glow: borders, large type, LED */
  --color-glow-dim: #6b21a8;
  --color-ash: #c9c4d1;         /* body text — carries the AA contrast on void */
  --color-bone: #f4f1f6;        /* headlines */
  --color-rot: #7f1d1d;         /* errors, banishment */
  --font-terminal: var(--font-geist-mono);
  --font-carved: var(--font-carved);   /* engraved display face, epitaphs and tombstones */
  --animate-glow-pulse: glow-pulse 3.2s ease-in-out infinite;
  @keyframes glow-pulse { 0%,100% { opacity:.55 } 50% { opacity:1 } }
}
```

The starter's `prefers-color-scheme` blocks and `font-family: Arial` on `body` are deleted. Fonts stay on `next/font/google` (self-hosted at build, no runtime request, no new dependency): `Geist_Mono` as the terminal face, plus one engraved display face for epitaphs (decision O5).

Accessibility rules that constrain the aesthetic, not the reverse (R14–R16):

- Saturated `--color-glow` is used for borders, glow, LEDs and large type. Body copy uses `--color-ash` on `--color-void`. Measured in M0: ash **11.9:1**, bone 18.2:1, glow **5.2:1** (so purple text clears AA as well), rot-bright 10.7:1 — while `--color-glow-dim` (2.3:1) and `--color-rot` (2.0:1) are below the floor and are restricted to borders and fills. The palette comment in `globals.css` carries these numbers.
- The status indicator always carries a text label; colour never carries state alone.
- Every decorative animation (glow pulse, scanline, flicker, glitch) is written under Tailwind's `motion-safe:` variant so `prefers-reduced-motion: reduce` silences all of it (AC-9).
- The screen announces verdict changes through one `aria-live="polite"` region, and focus moves to the screen's heading when the screen state changes, so a keyboard user is not left behind on the console.
- The 480×480 display is a scaled DOM element, not an image: text stays selectable, zoomable and readable by assistive technology.

---

## 9. Testing strategy

Layers, and what each is *for*. The dominant idea: everything interesting is a pure function of its inputs, so most of the important behaviour is provable without a DOM.

Runner setup (Vitest 4 `projects`, per the documented replacement for per-glob environments):

- project **`core`** — `environment: "node"`, matches `core/**/*.test.ts`, `engine/**/*.test.ts`, `persistence/**/*.test.ts`. No React, no jsdom, fast.
- project **`ui`** — `environment: "jsdom"`, matches `ui/**/*.test.tsx`, with `@vitejs/plugin-react`, `vite-tsconfig-paths`, `@testing-library/react` + `@testing-library/jest-dom` in `setupFiles`.
- **Playwright** for whole-flow behaviour against a production build, added in M2 with the first flow worth running end to end.

| Test | Layer | What it proves | ACs |
|---|---|---|---|
| `normalize.test.ts` | node | Accents, casing, punctuation and whitespace collapse to a canonical form; stopwords go; inflected forms (`studiato`/`studiare`/`studio`) collapse to one token | AC-16 |
| `lexicon.test.ts` | node | Every theme has patterns, a kind, and at least one epitaph template; no pattern is duplicated across themes; every `domain` theme with a micro-action has non-empty text | AC-10, AC-12 |
| `classify.test.ts` | node | A study+lateness+self-blame sentence yields those three themes, type `rimuginio`, `actionable: true`; a pure self-condemnation yields `actionable: false` and `microAction: null` | AC-10, AC-12 |
| `epitaph.test.ts` | node | Epitaph selection is deterministic for a given id and always non-empty; the same input never produces two different epitaphs | AC-16 |
| `similarity.test.ts` | node | Dice and Jaccard boundary behaviour: identical sets → 1, disjoint → 0, empty inputs do not divide by zero | — |
| `lexical-matcher.test.ts` **(fixture corpus)** | node | A table of ~15 real Italian pairs lands in the expected tier: near-duplicates → resurrection, theme-only relatives → suspicion, unrelated → none; and the gate suppresses trigram-only phantom matches. **This is the test that proves the feature is useful, not merely implemented** | AC-17, AC-18, AC-19 |
| `grave.test.ts` | node | `buryThought` produces a complete grave from an analysis; `recordDig` appends without mutating the input; the 3rd dig sets `banished` | AC-10, AC-21 |
| `narrator.test.ts` | node | Every outcome kind produces a non-empty headline and 1–3 lines; the same outcome + seed is byte-identical; the resurrection verdict names shared words or themes | AC-16, AC-22 |
| `codec.test.ts` | node | Valid envelopes round-trip; invalid JSON, wrong types, an unknown grave state and a missing field are all rejected as `Result.err`; unknown extra fields survive a round-trip | AC-26 |
| `repository.test.ts` | node (memory + fake failing storage) | Corrupt state is quarantined before the key is cleared and the cemetery starts empty; a newer `schemaVersion` sets `read-only` and performs **no write**; a throwing `write` surfaces as a failure rather than a silent success | AC-26, AC-27, AC-28 |
| `engine.test.ts` | node (in-memory repo, stub ports) | `proposeBurial` writes nothing; `confirmBurial` persists exactly one grave and applies user edits; a resurrection proposal creates no grave and appends one dig; empty input is refused | AC-13, AC-15, AC-17 |
| `chaos.test.ts` / `rational.test.ts` | node | Chaos is uniform over options under a seeded generator and reproducible; the tone changes at the third rejection; Rational ranks by weighted score, names the two decisive criteria, and breaks ties deterministically | AC-31, AC-32 |
| `device-screen.test.tsx` | jsdom | Every `ScreenState` variant renders its required text: standby shows the rotating line and the last verdict, `buried` shows the epitaph and the micro-action, unknown menu items render disabled, the error state renders in-voice copy — i.e. the device contract is completely renderable | AC-5, AC-6, AC-8, AC-11 |
| `console-input.test.tsx` | jsdom | Empty submission is refused in-voice; the proposal step exposes an editable micro-action; submitting calls the engine exactly once | AC-13, AC-15 |
| `grave-card.test.tsx` / `filters.test.tsx` | jsdom | Type filtering narrows the rendered list and the no-results case has its own empty state | AC-24 |
| `cemetery-views.test.tsx` | jsdom | An empty cemetery renders the in-voice empty state with no skeleton and no call to action; an unknown grave id renders the in-voice not-found screen instead of throwing | AC-23, AC-25 |
| `use-voice-input.test.tsx` | jsdom (fake recognition) | `unsupported` when the constructor is absent; transcript accumulates from result events; each error code maps to its message; `stop()` cancels cleanly | AC-29, AC-30 |
| **`burial.spec.ts`** | Playwright | The real product milestone: type a rumination → grave with epitaph → reload → grave persists → type a near-duplicate → resurrection screen → dig count is 1 | AC-14, AC-17, AC-20 |
| **`suspicion.spec.ts`** | Playwright | A theme-only relative raises suspicion; "yes" records a dig and creates no grave; "no" creates a second grave | AC-18 |
| **`corrupt-state.spec.ts`** | Playwright | With deliberately corrupt `localStorage` seeded before load, the app boots, shows the profanation screen, and the quarantine key exists | AC-26 |

**Toolchain verification** (commands, not tests): `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` green on a clean checkout proves AC-2; the absence of starter content on `/` proves AC-1; a deliberate `import React` inside `core/` failing lint proves AC-3.

**Manual visual verification** (checklist kept in the roadmap, not automated): the box reads as a physical object with a bezel, a glowing button and a text-labelled status indicator (AC-4); glow and scanlines look right at 1× on `/device`; `prefers-reduced-motion` kills all motion (AC-9); body text contrast measured at ≥ 4.5:1 (R15); the layout survives 360 px, 768 px and 1440 px (R17); keyboard-only traversal of the whole burial flow (R14); live dictation in Chrome and Safari (AC-30); the box screen read aloud by a screen reader.

Deliberately not tested: exact phrase wording (content, not behaviour — tests assert non-empty, in-range and deterministic, never a specific sentence), CSS values, and live speech recognition.

---

## 10. Evolution path

| Future | What changes | What must not change |
|---|---|---|
| AI analyser (D4) | New `createLlmAnalyzer()` implementing `ThoughtAnalyzer`; a request boundary and a failure fallback to the rule analyser | `ThoughtAnalysis` shape, `Grave`, every screen |
| Semantic matching (D5) | New `createEmbeddingMatcher()` implementing `ResurrectionMatcher`; optional `vector` on `GraveDigest`; thresholds re-tuned against collected `confirmedByUser` digs (negative labels — denied suspicions — are not stored in the MVP and would be an additive field) | `MatchCandidate`, `tierOf` call sites, the engine, the UI |
| Backend / sync (D6) | New `CemeteryRepository` over HTTP; envelope becomes a sync payload; ids gain server provenance | Engine signatures, `core/`, screens |
| Physical device (D7) | A transport that ships `ScreenState` JSON to the panel; firmware renders it; `mood-map.ts` drives LEDs and the buzzer; encoder input produces `menu.selectedIndex` | `ScreenState` must stay serialisable — no functions, no React nodes, no class instances. This is the one invariant the MVP is protecting |
| Voice upgrades | `processLocally` / `available()` / `install()` for on-device recognition when support arrives | The hook's public shape |

The device path is why `ui/screens/**` may never read app state, and why every screen is expressible as data. If a screen ever needs a callback prop to render, that is the boundary breaking.

---

## 11. Technical risks

| Risk | Severity | Mitigation |
|---|---|---|
| Lexical matching feels stupid on real thoughts — the feature exists but does not delight | **High** (it is the product) | The theme lexicon carries the semantic weight; the fixture-corpus test is the quality gate; the suspicion tier turns uncertainty into dialogue instead of a wrong answer; thresholds are constants in one file |
| The Italian lexicon becomes a large hand-maintained artefact | Medium | Keep it small and honest in the MVP (roughly 12 themes, a few dozen patterns each). It is data, additively editable, and covered by structural tests. It is also the artefact the AI analyser eventually replaces |
| Purple-on-black fails contrast; the aesthetic quietly becomes unreadable | Medium | Palette split between glow colours and text colours; contrast measured in the M1 visual pass; the fix is a token change, not a redesign |
| `localStorage` loss (private mode, quota, a cleared browser) destroys the cemetery | Medium | Quarantine on corruption, never overwrite newer schemas, honest failure on write errors; export/import in D2 is the real answer, and the envelope format already is the export format |
| Cloud speech recognition sends ruminations to a third party | Medium | Voice is opt-in per use, off by default, absent where unsupported; the UI states that recognition is cloud-based where it is |
| Screen states drift between the simulator and the device preview | Medium | Structurally prevented: one `DeviceScreen`, one `ScreenState` union, a component test that renders every variant |
| Hydration mismatch from client-only state | Low | Fixed dark theme (nothing preference-dependent before paint), an explicit `loading` status while storage is read, and no `Date`/`Math.random()` during render — the engine injects `clock` and `ids` |
| Domain logic leaks into components under delivery pressure | Low | ESLint boundary rule on `core/**`, and the node test project cannot even load React |
| Next 16 differs from training-era Next in agent-authored code | Low | `AGENTS.md` mandates the bundled docs in `node_modules/next/dist/docs/`; typed routes and async `params` are already confirmed facts of this repo |

## 12. Rejected alternatives

- **Vite + React Router instead of Next.js.** The repository is already a Next 16 app and the future backend and device endpoints will want route handlers. No reason to spend the migration.
- **`output: "export"` static build.** Tempting for a local-first app, but it forecloses the route handlers the device will need. Revisit only if the app is ever hosted somewhere without Node.
- **A state-machine library for the box.** The `ScreenState` union plus engine-returned outcomes gives the readable half of a machine at zero dependency cost. Reconsider if mode flows grow real concurrency or long-running interruptible rituals.
- **Zustand / Redux / TanStack Query.** No server data, no cache invalidation, under ten fields of client state.
- **Zod / Valibot for the envelope.** One shape, one validator, fully tested. A dependency would be larger than the code it replaces.
- **IndexedDB (or Dexie) from the start.** Async complexity and a dependency for a dataset that fits comfortably in `localStorage`. The port makes the switch cheap when audio or scale demands it.
- **Framer Motion.** Glow, scanlines, flicker and glitch are CSS keyframes, and they must be suppressible under `prefers-reduced-motion` anyway.
- **shadcn/ui or any component library.** The entire design goal is *not* looking like a component library.
- **Canvas or WebGL for the device screen.** Would kill accessibility and make the firmware port harder, for a CRT effect achievable with CSS.
- **React Compiler.** Stable in Next 16 but off by default, needs Babel, and adds build time to an app with no measured render problem.
- **Storing thought embeddings locally via a WASM model.** That is D5 wearing a disguise: megabytes of model, a real performance budget, and infrastructure the MVP explicitly forbids.
