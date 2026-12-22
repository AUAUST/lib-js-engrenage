import { spawnProcess } from "#foundation/processes";
import type { Directory } from "#types";

// @debt repeats `runGit`'s failure handling only to accept the exit status of a revision naming no such object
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
  const args = [
    "rev-parse",
    "--verify",
    "--quiet",
    "--end-of-options",
    `${revision}^{${type}}`,
  ];

  const { status, stdout, stderr, error } = await spawnProcess("git", args, {
    cwd: root,
  });

  if (error !== undefined) {
    throw new Error("Cannot run git", { cause: error });
  }

  if (status === 1 && stdout === "") {
    return;
  }

  if (status !== 0) {
    throw new Error(`git ${args.join(" ")} failed: ${stderr.trim()}`);
  }

  return stdout.trim();
}
