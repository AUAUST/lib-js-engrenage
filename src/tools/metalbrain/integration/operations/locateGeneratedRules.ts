import { loadInstalledProject } from "#tools/metalbrain/adapters/loadInstalledProject.ts";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { ConfigResolver, FileLocation } from "#project/config";

/**
 * Where the rules metalbrain writes from generators sit, engrenage's project map
 * included; nowhere without one or a preferred agent.
 *
 * @throws {Error} The declared package is not installed, or its config is missing.
 */
export async function locateGeneratedRules(
  config: ConfigResolver,
): Promise<FileLocation | undefined> {
  const { preferred = [] } = await config.resolve("agents");

  if (preferred.length === 0) {
    return;
  }

  const { root } = config.context;

  const {
    listGeneratedRules,
  } = await loadMetalbrain(root, ["listGeneratedRules"]);

  const globs = await listGeneratedRules(await loadInstalledProject(config));

  return globs.length === 0 ? undefined : { globs };
}
