import { split, startsWith } from "@auaust/toolkit/string";

import { handoverType } from "#tools/git/constants";
import { findMainBranch } from "#tools/git/operations/findMainBranch.ts";
import { runGit } from "#tools/git/operations/runGit.ts";
import type { HandoverCommit } from "#tools/git/types";
import type { Directory } from "#types";

/**
 * The handover commits `commit` holds, and `base` does not, that no later
 * commit completes, newest first, those on the published main branch aside.
 * Any later commit completes them but a handover and a merge, whose content
 * no commit gate checks.
 *
 * @throws {Error} When git fails.
 */
export async function listUncompletedHandovers(
  root: Directory,
  commit: string,
  base?: string,
): Promise<readonly HandoverCommit[]> {
  const main = await findMainBranch(root);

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

  for (const record of split(output, "\0")) {
    if (record === "") {
      continue;
    }

    const [
      hash = "",
      parentList = "",
      abbreviated = "",
      subject = "",
    ] = split(record, "\x1f");

    const parents = split(parentList, " ");

    const handover = startsWith(subject, `${handoverType}: `);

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
