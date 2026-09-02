/**
 * `engine` — application layer.
 *
 * Use cases that orchestrate the domain: analyse → match → tier → narrate →
 * persist. Ports (repository, analyzer, matcher, narrator, clock, ids) are
 * injected, so the same use case can serve a button click today and a device
 * request later. No React.
 */
export {};
