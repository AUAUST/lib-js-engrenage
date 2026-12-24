import { modelFactsFile } from "#metalbrain/runtimes/hooks/constants";
import { readShippedJson } from "#metalbrain/runtimes/hooks/operations/readShippedJson.ts";
import { parseModelFacts } from "#metalbrain/runtimes/hooks/utils/parseModelFacts.ts";
import type { ModelFacts } from "#metalbrain/runtimes/types";

/**
 * Reads the model facts the package ships, failing when they do not
 * match their schema.
 */
export async function readModelFacts(): Promise<ModelFacts> {
  return parseModelFacts(await readShippedJson(modelFactsFile));
}
