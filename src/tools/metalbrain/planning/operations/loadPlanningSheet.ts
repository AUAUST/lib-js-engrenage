import { loadPlanningHost } from "#metalbrain/commands";
import { fillPlanningSheet } from "#metalbrain/planning";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { LoadedConfig } from "#project/config";

/**
 * Fills the planning sheet of the project `config` describes.
 */
export async function loadPlanningSheet(config: LoadedConfig): Promise<string> {
  return fillPlanningSheet(await loadPlanningHost(createProjectSource(config)));
}
