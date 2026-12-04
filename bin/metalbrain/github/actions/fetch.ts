import { settleChanges } from "#project/sync";
import { createGithubClient, fetchGithubSnapshot } from "#tools/github";
import { loadRunConfig } from "#tools/nexus";

export default async function (): Promise<void> {
  const config = await loadRunConfig();

  await fetchGithubSnapshot(config, await createGithubClient());

  await settleChanges(config, {
    check: false,
  });
}
