import { resolvePackageScripts } from "#project/package/operations/resolvePackageScripts.ts";
import type { ResolveCommand } from "#project/package/ports";

const buildScript = "build";

/**
 * Resolves to `command` while the contributed `build` script resolves one.
 */
export function createBuildingCommand(command: string): ResolveCommand {
  return async function resolveCommand(config) {
    const scripts = await resolvePackageScripts(config, [buildScript]);

    return scripts.has(buildScript) ? command : undefined;
  };
}
