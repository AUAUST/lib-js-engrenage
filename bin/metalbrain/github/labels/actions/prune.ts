import { getRunContext } from "@auaust/extendo";

import { createGithubClient } from "#metalbrain/planning";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { pruneLabels } from "#tools/github";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const host = await loadPlanningHost(config);

  const {
    deleted,
    refreshed,
  } = await pruneLabels(config, host, await createGithubClient());

  for (const name of deleted) {
    reporter.log(`deleted ${name}`);
  }

  if (refreshed) {
    await settleChanges(config, { check: false });
  }
}
