import { getRunContext } from "@auaust/extendo";

import { createGithubClient, pruneLabels } from "#metalbrain/planning";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { labels } = await config.resolve("github");

  const host = await loadPlanningHost(config);

  const {
    deleted,
    refreshed,
  } = await pruneLabels(host, await createGithubClient(), labels);

  for (const name of deleted) {
    reporter.log(`deleted ${name}`);
  }

  if (refreshed) {
    await settleChanges(config, { check: false });
  }
}
