import { tsdown, vite } from "#constants";
import { hasConfigFile } from "#project/steps";
import type { LoadedConfig } from "#project/config";

/**
 * Builds with Vite a scope holding its own Vite config file, where tsdown does
 * not build the package.
 */
export async function resolveViteBuildCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { hasDependency } = await config.resolve("dependencies");

  if (hasDependency(tsdown)) {
    return;
  }

  return (await hasConfigFile(config.context.filesystem, vite))
    ? "engrenage vite build"
    : undefined;
}
