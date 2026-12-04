import { join } from "node:path";

import { pathExists } from "#foundation/filesystem";
import { findRepositoryRoot } from "#tools/git";
import { gitDirectory } from "#tools/git/constants.ts";
import { resolveCurrentRepository } from "#tools/github/issues/api";
import type { IssueCheckout } from "#tools/github/issues/contract/types/IssueCheckout.ts";
import type { Directory } from "#types/Directory.ts";

export async function resolveLocalCheckout(
  root: Directory,
): Promise<IssueCheckout | undefined> {
  const [repository, repositoryRoot] = await Promise.all([
    resolveCurrentRepository(root),
    findRepositoryRoot(root),
  ]);

  if (
    repository === undefined ||
    !(await pathExists(join(repositoryRoot, gitDirectory)))
  ) {
    return;
  }

  return {
    repository,
    root,
    ref: "HEAD",
  };
}
