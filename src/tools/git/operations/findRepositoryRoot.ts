import { locateRepositoryRoot } from "#tools/git/operations/locateRepositoryRoot.ts";
import type { Directory } from "#types";

/**
 * The root of the Git repository holding `root`, or `root` itself outside
 * any repository.
 */
export async function findRepositoryRoot(root: Directory): Promise<Directory> {
  return (await locateRepositoryRoot(root)) ?? root;
}
