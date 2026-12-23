import type { Globs } from "#types";

/**
 * What makes a reader load a text: starting, working on a file the globs match,
 * or running a skill.
 */
export type LoadActivation =
  | { readonly kind: "start" }
  | { readonly kind: "paths"; readonly globs: Globs }
  | { readonly kind: "skill"; readonly name: string };
