import {
  ensureGithubSnapshot,
  resolveCurrentRepository,
} from "#metalbrain/planning/issues/api";
import { backlogFallbackHint } from "#metalbrain/planning/issues/drafts/constants";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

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
