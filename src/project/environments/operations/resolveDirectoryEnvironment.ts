import { getDirectoryEnvironment } from "#batiment/environments";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

/**
 * The environment covering the root-relative directory `dir` in the scope `config`
 * resolves: the one placed at its nearest directory at or above it.
 */
export async function resolveDirectoryEnvironment(
  config: ConfigResolver,
  dir: Directory,
): Promise<string | undefined> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  return getDirectoryEnvironment(environments.placements, dir);
}
