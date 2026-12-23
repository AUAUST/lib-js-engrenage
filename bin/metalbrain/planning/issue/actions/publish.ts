import { getRunContext } from "@auaust/extendo";

import { publishIssues } from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { createCitationPolicy, loadPlanningHost } from "#tools/metalbrain";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  const host = await loadPlanningHost(config);

  const {
    lines,
    passed,
  } = await publishIssues(host, createCitationPolicy(config), stems);

  for (const line of lines) {
    getRunContext().reporter.log(line);
  }

  if (!passed) {
    process.exitCode = 1;
  }
}
