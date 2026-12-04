import { getRunContext } from "#nexus/cli";
import { settleChanges } from "#project/sync";
import { createGithubClient, pruneLabels } from "#tools/github";
import { loadRunConfig } from "#tools/nexus";

export default async function (): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const {
    deleted,
    refreshed,
  } = await pruneLabels(config, await createGithubClient());

  for (const name of deleted) {
    reporter.log(`deleted ${name}`);
  }

  if (refreshed) {
    await settleChanges(config, { check: false });
  }
}
