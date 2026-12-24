import { thoroughnessLimitsFile } from "#metalbrain/runtimes/hooks/constants";
import { readShippedJson } from "#metalbrain/runtimes/hooks/operations/readShippedJson.ts";
import { parseThoroughnessLimits } from "#metalbrain/runtimes/hooks/utils/parseThoroughnessLimits.ts";
import type { ThoroughnessLimits } from "#metalbrain/runtimes/types";

/**
 * Reads the thoroughness limits the package ships, failing when they do not
 * match their schema.
 */
export async function readThoroughnessLimits(): Promise<ThoroughnessLimits> {
  return parseThoroughnessLimits(await readShippedJson(thoroughnessLimitsFile));
}
