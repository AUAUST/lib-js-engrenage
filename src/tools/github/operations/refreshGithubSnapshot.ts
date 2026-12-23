import {
  fetchGithubSnapshot,
  readGithubSnapshot,
  type GithubClient,
} from "#tools/github/issues/api";
import type { PlanningHost } from "#tools/github/issues/host";

export async function refreshGithubSnapshot(
  host: PlanningHost,
  client: GithubClient,
): Promise<boolean> {
  if ((await readGithubSnapshot(host)) === undefined) {
    return false;
  }

  await fetchGithubSnapshot(host, client);

  return true;
}
