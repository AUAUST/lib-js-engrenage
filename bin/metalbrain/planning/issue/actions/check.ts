import { getRunContext } from "@auaust/extendo";

import { checkIssues } from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  stems: readonly string[],
  {
    for: audience,
    checkout,
  }: { for: "worker" | "debugger"; checkout: readonly string[] },
): Promise<void> {
  const project = await host.loadProject();

  const planning = await project.loadPlanning();

  const { lines, passed } = await checkIssues(
    planning,
    await project.loadCitations(),
    stems,
    audience,
    {
      checkout,
      linked: await project.loadLinkedCheckouts(),
    },
  );

  for (const line of lines) {
    getRunContext().reporter.log(line);
  }

  if (!passed) {
    process.exitCode = 1;
  }
}
