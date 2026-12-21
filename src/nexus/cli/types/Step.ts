import type { ProvidedStep } from "#nexus/cli/types/ProvidedStep.ts";

/**
 * What reading a group yields next: an entry, or a source failing to load.
 */
export type Step =
  | ProvidedStep
  | { readonly kind: "failure"; readonly error: unknown };
