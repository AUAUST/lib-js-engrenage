import { getRunContext } from "@auaust/extendo";

import { claimIssues } from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  stems: readonly string[],
): Promise<void> {
  const project = await host.loadProject();

  const planning = await project.loadPlanning();

  for (const stem of await claimIssues(planning, stems)) {
    getRunContext().reporter.log(`${stem}: claimed`);
  }
}
