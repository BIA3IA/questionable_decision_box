/**
 * `core` — pure domain layer.
 *
 * Thought normalization, the Italian lexicon, classification, epitaphs, grave
 * transitions, resurrection matching, mode logic and narration live here.
 *
 * Rules (technical-spec §2, enforced by ESLint and by the `core` test project):
 *  - no React, no Next, no outer layer;
 *  - no `window`, no `localStorage`, no I/O;
 *  - no `Date.now()` and no `Math.random()` — time and randomness are injected,
 *    which is what keeps epitaphs and verdicts deterministic.
 */
export {};
