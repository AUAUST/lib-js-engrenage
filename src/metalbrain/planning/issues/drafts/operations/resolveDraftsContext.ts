import { ensureGithubSnapshot } from "#metalbrain/planning/issues/api";
import { backlogFallbackHint } from "#metalbrain/planning/issues/drafts/constants";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

export async function resolveDraftsContext(
  host: PlanningHost,
): Promise<DraftsContext> {
  const {
    git,
    repositoryOption,
    wordCaps,
    workspace,
    options: { contract: contractNames, repositories },
  } = host;

  const snapshot = await ensureGithubSnapshot(host);

  const [
    repository,
    registry,
  ] = await Promise.all([git.readRepository(workspace.root), repositories()]);

  return {
    snapshot,
    contractNames,
    wordCaps,
    repository,
    registry,
    repositoryOption,
    unresolvedHint: backlogFallbackHint,
  };
}
