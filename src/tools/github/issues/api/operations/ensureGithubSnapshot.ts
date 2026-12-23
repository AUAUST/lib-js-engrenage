import { createGithubClient } from "#tools/github/issues/api/factories/createGithubClient.ts";
import { fetchGithubSnapshot } from "#tools/github/issues/api/operations/fetchGithubSnapshot.ts";
import { readGithubSnapshot } from "#tools/github/issues/api/operations/readGithubSnapshot.ts";
import { locateGithubSnapshot } from "#tools/github/issues/api/utils/locateGithubSnapshot.ts";
import type { GithubSnapshot } from "#tools/github/issues/api/types";
import type { PlanningHost } from "#tools/github/issues/host";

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
