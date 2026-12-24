import { getRunContext } from "@auaust/extendo";

import { createGithubClient, pruneLabels } from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (host: CommandHost): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const labels = await project.loadLabels();

  const planning = await project.loadPlanning();

  const {
    deleted,
    refreshed,
  } = await pruneLabels(planning, await createGithubClient(), labels);

  for (const name of deleted) {
    reporter.log(`deleted ${name}`);
  }

  if (refreshed) {
    await project.settle();
  }
}
