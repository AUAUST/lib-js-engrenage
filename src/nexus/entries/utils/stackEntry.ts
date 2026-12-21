import type { StackEntry } from "#nexus/entries/types";

/**
 * An entry reporting an error's stack `trace`.
 *
 * @pure
 */
export function stackEntry(trace: string): StackEntry {
  return { kind: "stack", trace };
}
