import { chainAnnotation } from "#nexus/program-extensions/chain/operations/chainAnnotation.ts";
import type { Annotation } from "#nexus/cli";
import type { ChainNotes } from "#nexus/program-extensions/chain/types";

/**
 * Writes `notes` as the annotation chaining reads.
 *
 * @confined
 */
export function chainNotes(notes: ChainNotes): Annotation {
  return chainAnnotation.write(notes);
}
