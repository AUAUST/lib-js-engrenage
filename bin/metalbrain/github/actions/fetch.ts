import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { createGithubClient, fetchGithubSnapshot } from "#tools/github";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (): Promise<void> {
  const config = await loadRunConfig();

  await fetchGithubSnapshot(
    await loadPlanningHost(config),
    await createGithubClient(),
  );

  await settleChanges(config, {
    check: false,
  });
}
