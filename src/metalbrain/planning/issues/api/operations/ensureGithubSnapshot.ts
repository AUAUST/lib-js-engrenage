import { createGithubClient } from "#metalbrain/planning/issues/api/factories/createGithubClient.ts";
import { fetchGithubSnapshot } from "#metalbrain/planning/issues/api/operations/fetchGithubSnapshot.ts";
import { readGithubSnapshot } from "#metalbrain/planning/issues/api/operations/readGithubSnapshot.ts";
import { locateGithubSnapshot } from "#metalbrain/planning/issues/api/utils/locateGithubSnapshot.ts";
import type { GithubSnapshot } from "#metalbrain/planning/issues/api/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

export async function ensureGithubSnapshot(
  host: PlanningHost,
): Promise<GithubSnapshot> {
  const file = locateGithubSnapshot(host.workspace);

  const existing = await readGithubSnapshot(host);

  if (existing !== undefined) {
    return existing;
  }

  host.reporter.info(`No GitHub snapshot at ${file}: fetching it`);

  await fetchGithubSnapshot(host, await createGithubClient());

  const fetched = await readGithubSnapshot(host);

  if (fetched === undefined) {
    throw new Error(`Fetching the GitHub snapshot wrote nothing at ${file}`);
  }

  return fetched;
}
