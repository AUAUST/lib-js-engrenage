import {
  ensureGithubSnapshot,
  resolveCurrentRepository,
} from "#tools/github/issues/api/index.ts";
import { backlogFallbackHint } from "#tools/github/issues/drafts/constants.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";

export async function resolveDraftsContext(
  config: LoadedConfig,
): Promise<DraftsContext> {
  const [
    { contract: contractNames, repositories },
    snapshot,
  ] = await Promise.all([
    config.resolve("github"),
    ensureGithubSnapshot(config),
  ]);

  const [repository, registry] = await Promise.all([
    resolveCurrentRepository(config.context.root),
    repositories(),
  ]);

  return {
    snapshot,
    contractNames,
    repository,
    registry,
    unresolvedHint: backlogFallbackHint,
  };
}
