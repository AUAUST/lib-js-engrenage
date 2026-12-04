import {
  createGithubClient,
  resolveCurrentRepository,
  type GithubClient,
} from "#tools/github/issues/api/index.ts";
import { issueCache } from "#tools/github/issues/reads/constants.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { IssueReadContext } from "#tools/github/issues/reads/types/IssueReadContext.ts";

/**
 * What reads need from `config`, with one GitHub client created on first use.
 */
export async function resolveIssueReadContext(
  config: LoadedConfig,
): Promise<IssueReadContext> {
  const { root, filesystem } = config.context;

  const [{ repositories }, cache, repository] = await Promise.all([
    config.resolve("github"),
    config.resolve("cache"),
    resolveCurrentRepository(root),
  ]);

  let created: Promise<GithubClient> | undefined;

  function client() {
    created ??= createGithubClient();

    return created;
  }

  return {
    root,
    filesystem,
    cache: cache.for(issueCache),
    repository,
    registry: await repositories(),
    client,
  };
}
