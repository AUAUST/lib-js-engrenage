import { annotation } from "#nexus/cli";
import type { HelpNotes } from "#nexus/program-extensions/help/types";

/**
 * Reads and writes what commands state for help.
 *
 * @confined
 */
export const helpAnnotation = annotation<HelpNotes>("help");
