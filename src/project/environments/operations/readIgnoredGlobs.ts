import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types";

const dependencies = "**/node_modules";

/**
 * Reads what the project's discovery and structure walks leave out: what Git
 * ignores, and installed dependencies whether Git ignores them or not.
 */
export async function readIgnoredGlobs(config: ConfigResolver): Promise<Globs> {
  const git = await config.resolve("git");

  return [...(await git.ignored), dependencies];
}
