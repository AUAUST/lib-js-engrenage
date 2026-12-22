import { isError } from "@auaust/toolkit/error";

import { syncBlocks, type BlockFillers } from "#foundation/blocks";
import { markdownBlocks } from "#metalbrain/instructions/constants";
import { filterConditionalBlocks } from "#metalbrain/instructions/utils/filterConditionalBlocks.ts";
import type { FragmentConditions } from "#metalbrain/instructions/types";
import type { File } from "#types";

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
    if (!isError(error)) {
      throw error;
    }

    throw new Error(`${source}: ${error.message}`, { cause: error });
  }
}
