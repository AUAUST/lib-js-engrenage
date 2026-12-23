import {
  ensureGithubSnapshot,
  resolveCurrentRepository,
} from "#tools/github/issues/api";
import { backlogFallbackHint } from "#tools/github/issues/drafts/constants";
import type { DraftsContext } from "#tools/github/issues/drafts/types";
import type { PlanningHost } from "#tools/github/issues/host";

export async function resolveDraftsContext(
  host: PlanningHost,
): Promise<DraftsContext> {
  const {
    git,
    wordCaps,
    workspace,
    options: { contract: contractNames, repositories },
  } = host;

  const snapshot = await ensureGithubSnapshot(host);

  const [repository, registry] = await Promise.all([
    resolveCurrentRepository(git, workspace.root),
    repositories(),
  ]);

  return {
    snapshot,
    contractNames,
    wordCaps,
    repository,
    registry,
    unresolvedHint: backlogFallbackHint,
  };
}
