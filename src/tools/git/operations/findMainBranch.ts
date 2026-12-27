import { find, map } from "@auaust/toolkit/array";
import { split, trim } from "@auaust/toolkit/string";

import { runGit } from "#tools/git/operations/runGit.ts";
import type { Directory } from "#types";

const remoteHead = "refs/remotes/origin/HEAD";

/**
 * The repository's main branch: the one `origin` names as its default, otherwise
 * the first existing of the configured `init.defaultBranch`, `main` and `master`.
 *
 * @throws {Error} When git fails.
 */
export async function findMainBranch(
  root: Directory,
): Promise<string | undefined> {
  const configured = await runGit(root, [
    "config",
    "--default",
    "main",
    "--get",
    "init.defaultBranch",
  ]);

  const candidates = [trim(configured), "main", "master"];

  const output = await runGit(root, [
    "for-each-ref",
    "--format=%(refname) %(symref:lstrip=3)",
    remoteHead,
    ...map(candidates, (branch) => `refs/heads/${branch}`),
  ]);

  const references = new Map(
    map(split(output, "\n"), (line) => {
      const [name = "", target = ""] = split(line, " ");

      return [name, target] as const;
    }),
  );

  const published = references.get(remoteHead);

  if (published !== undefined && published !== "") {
    return published;
  }

  return find(candidates, (branch) => references.has(`refs/heads/${branch}`));
}
