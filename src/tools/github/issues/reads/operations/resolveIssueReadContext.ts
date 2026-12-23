import {
  createGithubClient,
  resolveCurrentRepository,
  type GithubClient,
} from "#tools/github/issues/api";
import type { PlanningHost } from "#tools/github/issues/host";
import type { IssueReadContext } from "#tools/github/issues/reads/types";

/**
 * What reads need from `host`, with one GitHub client created on first use.
 */
export async function resolveIssueReadContext(
  host: PlanningHost,
): Promise<IssueReadContext> {
  const {
    cache,
    git,
    options,
    workspace: { root, filesystem },
  } = host;

  const repository = await resolveCurrentRepository(git, root);

  let created: Promise<GithubClient> | undefined;

  function client() {
    created ??= createGithubClient();

    return created;
  }

  return {
    root,
    filesystem,
    cache,
    repository,
    registry: await options.repositories(),
    client,
  };
}
