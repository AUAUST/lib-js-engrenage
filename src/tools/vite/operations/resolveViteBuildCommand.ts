import { tsdown } from "#constants";
import type { LoadedConfig } from "#project/config";

/**
 * Builds with Vite where tsdown does not build the package.
 */
export async function resolveViteBuildCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { hasDependency } = await config.resolve("dependencies");

  return hasDependency(tsdown) ? undefined : "engrenage vite build";
}
