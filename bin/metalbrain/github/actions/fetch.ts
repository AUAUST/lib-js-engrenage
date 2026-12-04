import { settleChanges } from "#project/sync/index.ts";
import {
  createGithubClient,
  fetchGithubSnapshot,
} from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (): Promise<void> {
  const config = await loadRunConfig();

  await fetchGithubSnapshot(config, await createGithubClient());

  await settleChanges(config, {
    check: false,
  });
}
