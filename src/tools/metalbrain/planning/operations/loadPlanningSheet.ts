import { fillPlanningSheet } from "#metalbrain/planning";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Fills the planning sheet of the project `config` describes.
 */
export async function loadPlanningSheet(config: LoadedConfig): Promise<string> {
  return fillPlanningSheet(await loadPlanningHost(config));
}
