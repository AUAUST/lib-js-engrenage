import { runGit } from "#metalbrain/git";
import type { Directory } from "#types";

const peeledCommit = "^{commit}";

/**
 * The hash of the commit `revision` names; `undefined` when it names none.
 */
export async function readCommit(
  root: Directory,
  revision: string,
): Promise<string | undefined> {
  const output = await runGit(
    root,
    [
      "rev-parse",
      "--verify",
      "--quiet",
      "--end-of-options",
      `${revision}${peeledCommit}`,
    ],
    { passing: [0, 1] },
  );

  const hash = output.trim();

  return hash === "" ? undefined : hash;
}
