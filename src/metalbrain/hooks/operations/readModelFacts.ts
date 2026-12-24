import { modelFactsFile } from "#metalbrain/hooks/constants";
import { readShippedJson } from "#metalbrain/hooks/operations/readShippedJson.ts";
import { parseModelFacts } from "#metalbrain/hooks/utils/parseModelFacts.ts";
import type { ModelFacts } from "#metalbrain/hooks/types";

/**
 * Reads the model facts the package ships, failing when they do not
 * match their schema.
 */
export async function readModelFacts(): Promise<ModelFacts> {
  return parseModelFacts(await readShippedJson(modelFactsFile));
}
