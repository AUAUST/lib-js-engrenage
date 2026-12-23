import { getRunContext } from "@auaust/extendo";

import { checkIssues } from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { createCitationPolicy, loadPlanningHost } from "#tools/metalbrain";
import { readLinkedCheckouts } from "#tools/pnpm";

export default async function (
  stems: readonly string[],
  {
    for: audience,
    checkout,
  }: { for: "worker" | "debugger"; checkout: readonly string[] },
): Promise<void> {
  const config = await loadRunConfig();

  const host = await loadPlanningHost(config);

  const {
    lines,
    passed,
  } = await checkIssues(host, createCitationPolicy(config), stems, audience, {
    checkout,
    linked: await readLinkedCheckouts(config.context.root),
  });

  for (const line of lines) {
    getRunContext().reporter.log(line);
  }

  if (!passed) {
    process.exitCode = 1;
  }
}
