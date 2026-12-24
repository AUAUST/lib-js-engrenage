import { thoroughnessLimitsFile } from "#metalbrain/hooks/constants";
import { readShippedJson } from "#metalbrain/hooks/operations/readShippedJson.ts";
import { parseThoroughnessLimits } from "#metalbrain/hooks/utils/parseThoroughnessLimits.ts";
import type { ThoroughnessLimits } from "#metalbrain/hooks/types";

/**
 * Reads the thoroughness limits the package ships, failing when they do not
 * match their schema.
 */
export async function readThoroughnessLimits(): Promise<ThoroughnessLimits> {
  return parseThoroughnessLimits(await readShippedJson(thoroughnessLimitsFile));
}
