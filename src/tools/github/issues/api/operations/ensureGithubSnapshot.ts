import { githubSnapshotFile } from "#tools/github/issues/api/constants.ts";
import { createGithubClient } from "#tools/github/issues/api/operations/createGithubClient.ts";
import { fetchGithubSnapshot } from "#tools/github/issues/api/operations/fetchGithubSnapshot.ts";
import { readGithubSnapshot } from "#tools/github/issues/api/operations/readGithubSnapshot.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { GithubSnapshot } from "#tools/github/issues/api/types/GithubSnapshot.ts";

export async function ensureGithubSnapshot(
  config: ConfigResolver,
): Promise<GithubSnapshot> {
  const existing = await readGithubSnapshot(config);

  if (existing !== undefined) {
    return existing;
  }

  config.context.reporter.info(
    `No GitHub snapshot at ${githubSnapshotFile}: fetching it`,
  );

  await fetchGithubSnapshot(config, await createGithubClient());

  const fetched = await readGithubSnapshot(config);

  if (fetched === undefined) {
    throw new Error(
      `Fetching the GitHub snapshot wrote nothing at ${githubSnapshotFile}`,
    );
  }

  return fetched;
}
