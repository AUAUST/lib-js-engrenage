import { getRunContext } from "#nexus/cli/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { createGithubClient, pruneLabels } from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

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
