import type { HostedProject } from "@auaust/metalbrain/hosting/v1";

import { shareHostedProject } from "#tools/metalbrain/adapters/shareHostedProject.ts";
import { loadProjectFunctions } from "#tools/metalbrain/package";
import type { ConfigResolver } from "#project/config";

/**
 * The project the functions of `loadProjectFunctions` take, one per loaded config.
 *
 * @throws {Error} Metalbrain's package is not installed, or its config is missing.
 */
export async function loadHostedProject(
  config: ConfigResolver,
): Promise<HostedProject> {
  const { openProject } = await loadProjectFunctions(config, ["openProject"]);

  return shareHostedProject(config.context)(openProject);
}
