# Product Spec — Scatola delle decisioni discutibili (Questionable Decision Box)

Scope of this document: **what** the web application must do and **where the MVP boundary sits**.
Architecture, data models and contracts live in [technical-spec.md](./technical-spec.md).
Implementation order lives in [roadmap.md](./roadmap.md).
Historical product input: [reference/decision-box-react-original-plan.md](./reference/decision-box-react-original-plan.md) — treated as input, not as a contract.

Status: planning. Nothing in this document is implemented yet.

---

## 1. Product objective

The Decision Box is a sarcastic, ritualistic, tech-witchy decision device: matte black, purple glow, part terminal, part oracle, part judge.

It exists to do four things:

1. **Take a decision off the user's hands** when the decision does not deserve more thought (Chaos, Rational).
2. **Bury a thought** — a rumination, an impulse, shame, anxiety, a regret, a recurring loop — with a ceremony and an epitaph.
3. **Separate the useful residue from the useless self-punishment**: keep the micro-action if one exists, bury the self-condemnation either way.
4. **Remember**, and accuse the user when they try to dig a dead thought back up.

The web application has two roles that must never collapse into each other:

- **Box Simulator** — a prototype of the future physical display. Everything shown here is something the physical device could show.
- **Dashboard** — the comfortable web surface for typing, browsing the cemetery, filtering, reading history, configuring the Box.

The distinctive feature is the **Cimitero delle pessime decisioni**. It is not an archive table; it is narrative memory.

### Non-negotiable product qualities

- Italian-language UI and Italian-language Box voice. The Box's tone is dry, sarcastic and slightly unsettling, never cruel and never therapeutic-cheerful.
- The Box must not become an avoidance machine. When a thought contains a real, small, possible action, the Box leaves that action behind.
- It must feel like an object, not a SaaS dashboard. If a screen could belong to a project-management tool, it is wrong.

---

## 2. Users and use cases

Single user, single device, no accounts. The user is the author of the project; there is no second persona to design for in the MVP.

Primary use cases, in order of product importance:

| # | Use case | Trigger |
|---|---|---|
| U1 | "I am ruminating and I want it to stop being the main character." | Rumination, shame, regret, anxiety loop |
| U2 | "I already buried this. Am I doing it again?" | The same thought returns days later |
| U3 | "I want to see my cemetery." | Curiosity, retrospection, satisfaction |
| U4 | "Decide this for me, I do not care." | Trivial decision, decision fatigue |
| U5 | "Decide this for me, I do care, be strict." | Real decision with practical criteria |
| U6 | "Show me what the physical device will look like." | Building the hardware later |

U1, U2, U3 and U6 are MVP. U4 and U5 come immediately after. Everything else is deferred (§7).

---

## 3. Re-evaluation of the historical plan

Every significant item from the original document, classified. "Existing implementation" is empty on purpose: the repository contains only the `create-next-app` scaffold.

### Known requirements (carried into the product, MVP or later)

- Box Simulator as the landing surface, with standby phrases, fake status indicator, mode menu, last verdict.
- Device Preview at the physical display resolution, showing only what the device can show.
- Cemetery: bury a thought, generate an epitaph, list graves, open a grave, remember dig attempts.
- Separation between useless guilt and useful micro-action.
- Resurrection detection, keyword/tag based first, semantic later.
- Chaos mode (genuinely random) with a rejection counter that changes the Box's tone.
- Rational mode (weighted criteria scoring) with a blunt explanation of the verdict.
- Voice input as a progressive enhancement that fills a text field.
- Local persistence, no backend in the first version.
- A structured, reusable result object so the future physical Box can consume the same decisions.

### Recommended changes (deliberate departures from the historical plan)

| Change | Rationale |
|---|---|
| **`/cemetery/new` and `/cemetery/check` are merged into one flow.** Writing a thought *always* runs the resurrection check first. | Two routes that both take a thought and analyse it is a product mistake: the user cannot know in advance whether the thought is new. One flow, one input, the Box decides whether this is a burial or an accusation. Removes a route, removes a decision from the user, and makes U2 happen by accident instead of on purpose. |
| **`BoxResult` is split into a domain outcome and a narrated verdict.** | The historical `BoxResult` mixes what happened (`mode`, chosen option) with how it is spoken (`title`, `message`, `mood`) and with hardware detail (`ledEffect`). The device needs the narration; history and statistics need the outcome. See technical-spec §4. |
| **Grave gets a `themes` tag set derived from a hand-written Italian lexicon.** | Purely lexical matching cannot connect "non ho studiato in tempo per l'esame" to "ormai ho buttato via troppi giorni" — they share no words. A theme lexicon bridges the gap without embeddings, and doubles as the classifier and the epitaph selector. |
| **A three-tier resurrection result: none / suspicion / resurrection.** Suspicion asks the user to confirm. | Honest about the limits of v1 matching, and each confirmation is a labelled example that makes the later semantic upgrade measurable instead of speculative. |
| **Three dig attempts on the same grave and the Box banishes the thought.** | Gives the `banished` state an actual purpose in the MVP instead of leaving it decorative. See open decision O2. |
| **Text input lives in the dashboard console next to the box, not inside the 480×480 screen.** | A long rumination cannot be typed into a small square display, and the physical device will never be the primary text-entry surface. This split mirrors the eventual hardware reality. |
| **"Peso emotivo" (emotional weight) is dropped from the MVP.** | No MVP behaviour reads it — not matching, not narration, not the tombstone. It returns with Stats, as an additive optional field. |
| **`/stats` is not a separate MVP surface.** | Statistics need history to exist first. Deferred with History and Settings. |

### Deferred features (product-approved, not MVP)

Intervention mode, No Excuses mode, Biased mode; `/history`; `/stats`; `/settings` (including sarcasm level, custom standby phrases, custom categories, Rational weights, hourly rate); the "waiting list" for purchases; grave notes; manual exhumation; "turn into a task"; export/import; multi-theme visuals; real AI; embeddings and similarity search; backend, sync and authentication; ESP32 firmware and physical inputs.

### Open product decisions

| # | Decision | Default assumed by this plan | Blocks |
|---|---|---|---|
| O1 | Physical display resolution and aspect ratio. | 480×480 square, exposed as a single constant. | Nothing. Changing it later is one constant plus a visual pass. |
| O2 | Auto-banish threshold and behaviour. | 3rd dig on the same grave → `banished`, harsher narration, grave still matchable. | M3 narration copy only. |
| O3 | Is the micro-action editable before confirming a burial? | Yes — one editable field in the proposal step. | M2 UI. |
| O4 | Does burial keep the propose → confirm two-step, or bury in one shot? | Keep the two-step. It is the ritual, and it is where the user corrects a wrong classification. | M2 flow. |
| O5 | Display font for epitaphs and tombstones. | An engraved-inscription face (Cinzel) via `next/font/google`, alongside Geist Mono as the terminal face. | M1 visual identity. |

---

## 4. Core flows

Flow copy below is indicative, not final. The Box's phrase banks are content, and content can change without changing behaviour.

### F1 — Bury a thought (MVP, the heart of the product)

1. User is on `/`. The box is in **standby**, showing a rotating line ("Il rimuginio è vietato dopo le 23:00").
2. User presses the purple button, or focuses the console, and writes (or dictates, from M4) a thought.
3. The box enters **thinking** with a short ritual delay.
4. The Box analyses the thought and produces a **proposal**: normalised thought, type, whether anything is still actionable, a micro-action if so, an epitaph, and a message.
5. The user confirms, or edits the micro-action / epitaph, or abandons.
6. On confirm, the grave is written to local storage. The box shows the **buried** screen: epitaph, micro-action if any, one closing line.
7. `/cemetery` now contains the grave.

**Failure and empty states:** empty or whitespace-only input is refused in the Box's voice, not with a form error. Input over the length limit is refused the same way. If storage cannot be written (quota, private mode), the burial is reported as failed in-voice, the grave is not silently lost, and the app enters read-only mode.

### F2 — The Box catches a dig (MVP, the differentiator)

Same entry point as F1 — there is no separate "check" surface.

- **Resurrection tier** (strong match): the box goes to the **resurrection** screen. "Riesumazione rilevata." plus the epitaph of the existing grave and the dig count. A dig is recorded on that grave. No new grave is created.
- **Suspicion tier** (weak match): the box shows the candidate grave and asks whether it is the same thing.
  - *Yes* → a dig is recorded, with `confirmedByUser: true`. No new grave.
  - *No* → the burial continues as F1 from step 4 and the thought becomes its own grave. The denial itself is **not** stored: no MVP surface reads it, and because the new grave is then matchable in its own right, an unremembered denial cannot repeat itself.
- **None**: F1 continues unchanged.
- On the 3rd dig of a grave, the Box banishes it (O2).

**Empty state:** with an empty cemetery, no check runs and nothing is mentioned. The first thought is always a burial.

### F3 — Visit the cemetery (MVP)

`/cemetery` lists graves as an archive of tombstones, newest first: epitaph, type, burial date, state, dig count. Filter by type. Empty state is in-voice ("Il cimitero è vuoto. Sospetto."), not an illustration with a "Get started" button.

`/cemetery/[id]` shows one grave: original text, normalised thought, epitaph, type, themes, micro-action, state, and a timeline of burial + every dig attempt with its date. MVP actions: "Lascia sepolta" (acknowledge and leave) and "Bandisci". A missing or unknown id renders an in-voice not-found screen.

### F4 — Device preview (MVP)

`/device` renders the device screen at exact display resolution, with no bezel and no dashboard chrome, plus a picker for every screen state: standby, menu, thinking, verdict, resurrection, buried, error. It is a design and firmware reference surface: if a state cannot be rendered here, the device cannot show it.

### F5 — Chaos (post-MVP, M5)

Decision name, two or more options, "Lascia decidere al caos" → a genuinely random choice, narrated. Post-verdict actions: accept, reject, re-roll, bury this decision. Rejections are counted within the session; from the third rejection the Box's tone changes.

### F6 — Rational (post-MVP, M5)

Options scored on practical criteria (time, cost, urgency, energy, usefulness, consequences, deadline pressure) on a 1–5 scale, weighted sum, blunt verdict naming the two criteria that decided it. Ties resolved deterministically.

### F7 — Voice input (post-MVP, M4)

A microphone affordance appears **only** where the browser supports recognition. Press to talk → "Il cimitero sta ascoltando." → transcript lands in the text field → the user edits it and continues F1. Denied permission, no speech, or a recognition error degrade to text with an in-voice notice. The application is fully usable with the keyboard alone, forever.

---

## 5. Requirements

### Functional (MVP)

- R1 Bury a free-text thought and persist it locally, surviving reload and browser restart.
- R2 Derive, at burial: normalised thought, theme tags, type, actionability, micro-action (or none), epitaph. Derivation is deterministic — the same text yields the same result.
- R3 Let the user correct the micro-action and the epitaph before confirming.
- R4 Check every new thought against every existing grave and classify the result as none / suspicion / resurrection.
- R5 Record dig attempts on the matched grave, with date, the text used, the score, and whether the user confirmed it.
- R6 Banish a grave, manually or on the 3rd dig.
- R7 List and filter graves; open a single grave with its full timeline.
- R8 Render every Box screen state at the physical display resolution on a dedicated route.
- R9 Never lose or silently overwrite stored data: unreadable state is quarantined, state from a newer schema puts the app in read-only mode.
- R10 The Box speaks Italian, in a consistent voice, in every state including errors and empty states.

### Non-functional (MVP)

- R11 Domain logic (analysis, epitaphs, matching, scoring, narration) is importable and testable with no React, no DOM and no browser storage.
- R12 Everything the device could display is expressible as one serialisable screen-state value. No React-only construct may be required to render a Box screen.
- R13 The rule-based analyser and the lexical matcher sit behind explicit interfaces, replaceable by AI implementations without touching UI code.
- R14 Keyboard-operable: every action reachable and triggerable without a pointer; visible focus; verdict changes announced to assistive technology.
- R15 Body text meets WCAG AA contrast on the black background. Saturated purple is used for glow, borders and large type only.
- R16 Animation respects `prefers-reduced-motion`: glow, flicker and glitch are decorative and must be suppressible.
- R17 Usable from 360 px wide up. The device screen scales as a unit and never reflows internally — it is a display, not a responsive layout.
- R18 No network request is required to bury a thought, read the cemetery or run a check.

---

## 6. MVP boundary and non-goals

### The MVP is exactly this

Box Simulator with standby, menu, thinking, verdict, buried, resurrection and error states · one console input · burial with epitaph and micro-action · local persistence · resurrection detection v1 with three tiers · cemetery list, filter and detail with dig timeline · device preview at display resolution · voice input as progressive enhancement.

### Explicit non-goals for the first implementation

Not "later" — **not now**, and no code, dependency, config, folder or abstraction may be added in anticipation of them:

1. No backend, API route, server action, database or hosted service.
2. No authentication, accounts or multi-user anything.
3. No AI, LLM, embeddings, vector store or similarity service.
4. No cloud sync, no cross-device state, no `storage`-event multi-tab reconciliation.
5. No ESP32 firmware, serial, BLE, MQTT or device transport. Only the shape of the eventual contract.
6. No audio recording, upload, storage or server-side transcription. Browser recognition only, or nothing.
7. No Intervention, No Excuses or Biased modes.
8. No `/history`, `/stats` or `/settings` routes.
9. No export/import, no backup, no grave notes, no manual exhumation, no "turn into a task".
10. No i18n framework, no locale switching, no second language.
11. No state-management library, no component library, no animation library, no schema-validation library, no ORM.
12. No PWA, offline installability, service worker or push notifications.
13. No analytics, telemetry or error reporting service.
14. No theming system or light mode. One theme: matte black with purple glow.
15. No emotional-weight field, no money-saved tracking, no charts.

**Scope-creep rule:** if a task cannot be traced to a requirement in §5 or an acceptance criterion in §8, it is out of the MVP. Adding it requires updating this document first.

---

## 7. Deferred capabilities and the order they return

| Wave | Contents | Prerequisite |
|---|---|---|
| D1 | Chaos and Rational modes (F5, F6) | MVP verdict/narration pipeline |
| D2 | History, Stats, Settings, export/import, emotional weight, custom phrases | A stored verdict log |
| D3 | Intervention, No Excuses, Biased modes | Settings (thresholds, hourly rate) |
| D4 | AI analyser: better normalisation, classification, epitaphs, micro-actions | Analyser interface + a real corpus of graves |
| D5 | Semantic resurrection matching (embeddings + similarity search) | Matcher interface + the labelled suspicion confirmations collected from M3 onward |
| D6 | Backend, storage sync, optional auth | An actual second device |
| D7 | ESP32: screen-state transport, firmware renderer, encoder / button / LED / buzzer | D6 and the physical panel |

D4 and D5 are why R13 exists. D7 is why R12 exists. Nothing about D1–D7 may be built during the MVP.

---

## 8. Acceptance criteria

Each criterion is observable behaviour. Their verification method is defined in technical-spec §9 and scheduled in roadmap milestones.

### Foundation

- **AC-1** The application shows no `create-next-app` content. `/` is the Box, titled and described as the Scatola delle decisioni discutibili, in Italian, on a matte-black surface with purple glow.
- **AC-2** `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass on a clean checkout, with `pnpm-lock.yaml` as the only lockfile in the repository.
- **AC-3** No module under the domain layer can import React, Next or the persistence layer. A violating import fails lint.

### Box and device presentation

- **AC-4** `/` renders a box that reads as a physical object: bezel, glowing purple button, status indicator with a **text** label, and a square display.
- **AC-5** The standby screen rotates through Box phrases and shows the last verdict when one exists.
- **AC-6** `/device` renders the display at exactly the configured resolution, with a picker for all seven screen states, and no dashboard chrome.
- **AC-7** The same screen component renders both surfaces — the box screen and the device preview are not two implementations.
- **AC-8** Menu entries for unimplemented modes are visibly disabled and refuse in the Box's voice.
- **AC-9** With `prefers-reduced-motion: reduce`, no glow pulse, flicker or glitch animation runs.

### Burial

- **AC-10** Writing "Non ho studiato Analisi in tempo, sono scema." and confirming produces a grave whose type is a rumination, whose themes include study, lateness and self-condemnation, which is actionable, which carries a study micro-action, and which carries a non-empty epitaph.
- **AC-11** The buried screen shows the epitaph and the micro-action, and the closing line acknowledges the thought without endorsing the self-punishment.
- **AC-12** A thought whose only content is self-condemnation is buried as **not** actionable, with no micro-action, and the Box says so.
- **AC-13** Editing the proposed micro-action before confirming stores the edited value.
- **AC-14** After a full page reload, the grave is still in `/cemetery` with identical epitaph and burial date.
- **AC-15** Submitting empty or whitespace-only text produces an in-voice refusal and creates no grave.
- **AC-16** The same input text always produces the same epitaph, micro-action and classification.

### Resurrection

- **AC-17** Burying "Non ho studiato in tempo per l'esame." after AC-10's grave triggers the resurrection screen, records a dig on the existing grave, and creates no new grave.
- **AC-18** Burying "Ormai ho buttato via troppi giorni." after AC-10's grave triggers the **suspicion** screen naming that grave; confirming records a dig with `confirmedByUser: true`; denying creates a new grave instead.
- **AC-19** An unrelated thought ("Devo comprare il pane.") triggers neither tier and is buried normally.
- **AC-20** `/cemetery/[id]` shows a timeline containing the burial and every dig with its date and the text used.
- **AC-21** The 3rd dig on one grave sets it to `banished` and the Box's response escalates.
- **AC-22** The resurrection verdict names *why* it matched, in the Box's voice, using shared words or shared themes.

### Cemetery

- **AC-23** An empty cemetery renders an in-voice empty state, no skeletons, no illustration, no call to action.
- **AC-24** Filtering by type narrows the list, and a filter with no results has its own in-voice empty state.
- **AC-25** An unknown grave id renders an in-voice not-found screen, not a crash and not a Next.js error page.

### Persistence integrity

- **AC-26** Corrupt stored state (invalid JSON, or a valid object failing validation) is copied to a quarantine key, the app starts with an empty cemetery, and the Box reports the profanation.
- **AC-27** Stored state whose schema version is newer than the running code is **not** overwritten: the app is read-only and says so.
- **AC-28** A storage write failure surfaces as a failed burial in-voice; the app does not claim to have buried anything.

### Voice (M4)

- **AC-29** Where recognition is unsupported, no microphone affordance is rendered and every flow remains completable by keyboard.
- **AC-30** Where it is supported, dictation fills the text field, the transcript is editable before submission, and denied permission or a recognition error degrades to text with an in-voice notice.

### Modes (M5)

- **AC-31** Chaos over N options selects uniformly at random, is reproducible under a seeded generator in tests, and changes tone from the third rejection.
- **AC-32** Rational ranks options by weighted score, names the two decisive criteria, and resolves ties deterministically.
