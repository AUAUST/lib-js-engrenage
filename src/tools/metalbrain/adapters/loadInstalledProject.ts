import type { HostedProject } from "@auaust/metalbrain/hosting/v1";

import { shareHostedProject } from "#tools/metalbrain/adapters/shareHostedProject.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver } from "#project/config";

/**
 * The project the functions of `loadMetalbrain` take, one per loaded config:
 * that of `loadHostedProject` outside metalbrain's repository.
 *
 * @throws {Error} Metalbrain's package is not installed, or its config is missing.
 */
export async function loadInstalledProject({
  context,
}: ConfigResolver): Promise<HostedProject> {
  const { openProject } = await loadMetalbrain(context.root, ["openProject"]);

  return shareHostedProject(context)(openProject);
}
