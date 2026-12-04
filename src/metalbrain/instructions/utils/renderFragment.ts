import { syncBlocks } from "#foundation/blocks/index.ts";
import { markdownBlocks } from "#metalbrain/instructions/constants.ts";
import { filterConditionalBlocks } from "#metalbrain/instructions/utils/filterConditionalBlocks.ts";
import type { FragmentConditions } from "#metalbrain/instructions/types/FragmentConditions.ts";
import type { BlockFillers } from "#types/BlockFillers.ts";
import type { File } from "#types/File.ts";

/**
 * Renders an instruction fragment: keeps the conditional blocks whose
 * condition holds, then fills its blocks and drops their markers, prefixing
 * any error with `source`.
 */
export async function renderFragment(
  body: string,
  source: File,
  conditions: FragmentConditions,
  fillers: BlockFillers,
): Promise<string> {
  try {
    const kept = await filterConditionalBlocks(body, conditions);

    return await syncBlocks(kept, markdownBlocks, fillers, {
      markers: "drop",
    });
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    throw new Error(`${source}: ${error.message}`, { cause: error });
  }
}
