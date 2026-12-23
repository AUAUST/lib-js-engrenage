import { getRunContext } from "@auaust/extendo";

import { claimIssues } from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (stems: readonly string[]): Promise<void> {
  const host = await loadPlanningHost(await loadRunConfig());

  for (const stem of await claimIssues(host, stems)) {
    getRunContext().reporter.log(`${stem}: claimed`);
  }
}
