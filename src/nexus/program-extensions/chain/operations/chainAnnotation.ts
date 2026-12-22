import { annotation } from "#nexus/cli";
import type { ChainNotes } from "#nexus/program-extensions/chain/types";

/**
 * Reads and writes what commands state for chaining.
 *
 * @confined
 */
export const chainAnnotation = annotation<ChainNotes>("chain");
