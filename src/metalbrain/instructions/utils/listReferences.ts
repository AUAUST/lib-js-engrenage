import { listBlockMarkers } from "#foundation/blocks/index.ts";
import { markdownBlocks } from "#metalbrain/instructions/constants.ts";

// @debt counts reference markers inside code, unlike listInstructionMarkers; syncBlocks fills those too, so one definition of an instruction's markers is missing
/**
 * The references of an instruction file's `@reference` markers, in order, `""`
 * for a marker naming none.
 */
export function listReferences(content: string): readonly string[] {
  return listBlockMarkers(content, markdownBlocks)
    .filter(({ directive }) => directive === "reference")
    .map(({ args: [reference = ""] }) => reference);
}
