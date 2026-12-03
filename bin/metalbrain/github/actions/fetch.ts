import { settleChanges } from "#project/sync/index";
import { createGithubClient, fetchGithubSnapshot } from "#tools/github/index";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (): Promise<void> {
  const config = await loadRunConfig();

  await fetchGithubSnapshot(config, await createGithubClient());

  await settleChanges(config, {
    check: false,
  });
}
