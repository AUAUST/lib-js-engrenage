import { loadPlanningHost as load } from "#metalbrain/commands";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import type { PlanningHost } from "#metalbrain/planning";
import type { LoadedConfig } from "#project/config";

/**
 * What planning receives in the project `config` describes.
 */
export async function loadPlanningHost(
  config: LoadedConfig,
): Promise<PlanningHost> {
  return load(createProjectSource(config));
}
