import { fillPlanningSheet } from "#tools/github/issues/planning/operations/fillPlanningSheet.ts";
import { loadPlanningHost } from "#tools/metalbrain";
import type { LoadedConfig } from "#project/config";

/**
 * Fills the planning sheet of the project `config` describes.
 */
export async function loadPlanningSheet(config: LoadedConfig): Promise<string> {
  return fillPlanningSheet(await loadPlanningHost(config));
}
