import {
  createGithubClient,
  resolveCurrentRepository,
  type GithubClient,
} from "#metalbrain/planning/issues/api";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type { IssueReadContext } from "#metalbrain/planning/issues/reads/types";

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
