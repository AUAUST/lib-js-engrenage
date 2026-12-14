import { tsdown } from "#constants";
import type { LoadedConfig } from "#project/config";

/**
 * Type-checks the package tsdown builds.
 */
export async function resolveDistTypecheckCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { hasDependency } = await config.resolve("dependencies");

  return hasDependency(tsdown) ? "engrenage typecheck:dist" : undefined;
}
