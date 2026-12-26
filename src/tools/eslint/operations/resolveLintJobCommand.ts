import type { LoadedConfig } from "#project/config";

/**
 * The lint CI runs in a job of its own, while `github.lintJob` is on.
 */
export async function resolveLintJobCommand(
  config: LoadedConfig,
): Promise<string | undefined> {
  const { lintJob } = await config.resolve("github");

  return lintJob ? "engrenage eslint" : undefined;
}
