import {
  ensureGithubSnapshot,
  resolveCurrentRepository,
} from "#tools/github/issues/api";
import { backlogFallbackHint } from "#tools/github/issues/drafts/constants";
import type { LoadedConfig } from "#project/config";
import type { DraftsContext } from "#tools/github/issues/drafts/types";

export async function resolveDraftsContext(
  config: LoadedConfig,
): Promise<DraftsContext> {
  const [
    { contract: contractNames, repositories },
    { wordCaps },
    snapshot,
  ] = await Promise.all([
    config.resolve("github"),
    config.resolve("agents"),
    ensureGithubSnapshot(config),
  ]);

  const [repository, registry] = await Promise.all([
    resolveCurrentRepository(config.context.root),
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
