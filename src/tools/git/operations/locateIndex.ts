import { cacheAsync } from "@auaust/toolkit/function";
import { trim } from "@auaust/toolkit/string";

import { resolve } from "#foundation/filesystem";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory, File } from "#types";

/**
 * The index file of the repository at `root`, which may not exist yet, asked
 * from git once per process.
 *
 * @throws {Error} When git fails.
 */
export const locateIndex = cacheAsync(
  async (root: Directory): Promise<File> => {
    const path = await runGit(root, ["rev-parse", "--git-path", "index"]);

    return resolve(root, trim(path));
  },
);
