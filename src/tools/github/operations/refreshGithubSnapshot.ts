import {
  fetchGithubSnapshot,
  readGithubSnapshot,
  type GithubClient,
  type PlanningHost,
} from "#metalbrain/planning";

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
