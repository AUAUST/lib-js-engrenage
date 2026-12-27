import { ExecutableError } from "@auaust/extendo/executables";
import { trim } from "@auaust/toolkit/string";

import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types";

/**
 * The hash of the `type` object `revision` names; `undefined` when the
 * repository holds none.
 *
 * @throws {Error} When git fails.
 */
export async function readObject(
  root: Directory,
  revision: string,
  type: "commit" | "tree",
): Promise<string | undefined> {
  try {
    const hash = await runGit(root, [
      "rev-parse",
      "--verify",
      "--quiet",
      "--end-of-options",
      `${revision}^{${type}}`,
    ]);

    return trim(hash);
  } catch (error) {
    if (
      error instanceof ExecutableError &&
      error.exitCode === 1 &&
      error.stdout === ""
    ) {
      return;
    }

    throw error;
  }
}
