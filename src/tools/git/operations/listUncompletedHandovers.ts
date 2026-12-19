import { handoverType } from "#tools/git/constants";
import { findMainBranch } from "#tools/git/operations/findMainBranch.ts";
import { readCommit } from "#tools/git/operations/readCommit.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { HandoverCommit } from "#tools/git/types";
import type { Directory } from "#types";

/**
 * The handover commits `revision` holds, and `base` does not, that no later
 * commit completes, newest first, those on the published main branch aside.
 * Any later commit completes them but a handover and a merge, whose content
 * no commit gate checks.
 *
 * @throws {Error} When git fails.
 */
export async function listUncompletedHandovers(
  root: Directory,
  revision = "HEAD",
  base?: string,
): Promise<readonly HandoverCommit[]> {
  const [
    commit,
    main,
  ] = await Promise.all([readCommit(root, revision), findMainBranch(root)]);

  if (commit === undefined) {
    return [];
  }

  const output = await runGit(root, [
    "log",
    "-z",
    "--topo-order",
    "--format=%H%x1f%P%x1f%h%x1f%s",
    commit,
    "--not",
    ...(base === undefined ? [] : [base]),
    ...(main === undefined ? [] : [`--remotes=*/${main}`]),
    "--",
  ]);

  const completed = new Set<string>();

  const handovers: HandoverCommit[] = [];

  for (const record of output.split("\0")) {
    if (record === "") {
      continue;
    }

    const [
      hash = "",
      parentList = "",
      abbreviated = "",
      subject = "",
    ] = record.split("\x1f");

    const parents = parentList.split(" ");

    const handover = subject.startsWith(`${handoverType}: `);

    if (completed.has(hash) || (!handover && parents.length === 1)) {
      for (const parent of parents) {
        completed.add(parent);
      }
    }

    if (handover && !completed.has(hash)) {
      handovers.push({
        hash,
        abbreviated,
        subject,
      });
    }
  }

  return handovers;
}
