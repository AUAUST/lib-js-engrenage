import { helpAnnotation } from "#nexus/program-extensions/help/operations/helpAnnotation.ts";
import type { Annotation } from "#nexus/cli";
import type { HelpNotes } from "#nexus/program-extensions/help/types";

/**
 * Writes `notes` as the annotation help reads.
 *
 * @confined
 */
export function helpNotes(notes: HelpNotes): Annotation {
  return helpAnnotation.write(notes);
}
