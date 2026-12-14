import { tsdown } from "#constants";
import type { LoadedConfig } from "#project/config";

/**
 * Tests the package tsdown builds.
 */
export async function resolveDistTestCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { hasDependency } = await config.resolve("dependencies");

  return hasDependency(tsdown) ? "engrenage vitest:dist" : undefined;
}
