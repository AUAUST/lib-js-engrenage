import { formatBlockMarker } from "#foundation/blocks/index.ts";
import { markdownBlocks } from "#metalbrain/instructions/constants.ts";

/**
 * The `<!-- @reference <reference> -->` marker line of a reference block.
 */
export function formatReferenceMarker(reference: string): string {
  return formatBlockMarker(markdownBlocks, "reference", [reference]);
}
