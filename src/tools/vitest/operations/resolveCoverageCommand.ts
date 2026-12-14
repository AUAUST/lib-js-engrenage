import { vitestCoverageIstanbul } from "#constants";
import type { LoadedConfig } from "#project/config";

/**
 * Measures coverage with the Istanbul provider installed.
 */
export async function resolveCoverageCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { hasDependency } = await config.resolve("dependencies");

  return hasDependency(vitestCoverageIstanbul)
    ? "engrenage vitest:coverage"
    : undefined;
}
