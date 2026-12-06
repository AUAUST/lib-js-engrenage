import { dirname, join } from "node:path";

import { pathExists } from "#foundation/filesystem";
import { gitDirectory } from "#tools/git/constants";
import type { Directory } from "#types";

/**
 * The root of the Git repository holding `root`, itself or its nearest ancestor
 * holding a `.git` entry; `undefined` outside any repository.
 */
export async function locateRepositoryRoot(
  root: Directory,
): Promise<Directory | undefined> {
  if (await pathExists(join(root, gitDirectory))) {
    return root;
  }

  const parent = dirname(root);

  return parent === root ? undefined : locateRepositoryRoot(parent);
}
