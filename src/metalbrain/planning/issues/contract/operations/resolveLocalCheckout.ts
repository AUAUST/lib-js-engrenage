import { resolveCurrentRepository } from "#metalbrain/planning/issues/api";
import type { IssueCheckout } from "#metalbrain/planning/issues/contract/types";
import type { GitReader } from "#metalbrain/planning/issues/host";
import type { Directory } from "#types";

export async function resolveLocalCheckout(
  git: GitReader,
  root: Directory,
): Promise<IssueCheckout | undefined> {
  const [repository, isCheckout] = await Promise.all([
    resolveCurrentRepository(git, root),
    git.isCheckout(root),
  ]);

  if (repository === undefined || !isCheckout) {
    return;
  }

  return {
    repository,
    root,
    ref: "HEAD",
    listCommits: () => git.listIssueCommits(root, "HEAD"),
  };
}
