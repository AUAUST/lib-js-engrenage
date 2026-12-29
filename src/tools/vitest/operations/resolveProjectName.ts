import type { LoadedConfig } from "#project/config";

/**
 * The name of a scope's Vitest project: its package's, else its directory.
 */
export async function resolveProjectName(
  config: LoadedConfig,
): Promise<string> {
  return (await config.resolve("name")) ?? config.context.scopeDir;
}
