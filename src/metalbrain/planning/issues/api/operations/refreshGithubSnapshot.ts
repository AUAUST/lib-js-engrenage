import { fetchGithubSnapshot } from "#metalbrain/planning/issues/api/operations/fetchGithubSnapshot.ts";
import { readGithubSnapshot } from "#metalbrain/planning/issues/api/operations/readGithubSnapshot.ts";
import type { GithubClient } from "#metalbrain/planning/issues/api/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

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
