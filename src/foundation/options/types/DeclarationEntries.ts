import type { Declaration } from "#foundation/options/ports/Declaration.ts";

/**
 * The declarations of an object option's entries, by key.
 */
export type DeclarationEntries = Readonly<
  Record<string, Declaration<unknown, unknown, never>>
>;
