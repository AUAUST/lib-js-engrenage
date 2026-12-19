import { getRunContext } from "#nexus/cli";
import { checkIssues } from "#tools/github";
import { createCitationPolicy } from "#tools/metalbrain";
import { loadRunConfig } from "#tools/nexus";
import { readLinkedCheckouts } from "#tools/pnpm";

export default async function (
  stems: readonly string[],
  {
    for: audience,
    checkout,
  }: { for: "worker" | "debugger"; checkout: readonly string[] },
): Promise<void> {
  const config = await loadRunConfig();

  const {
    lines,
    passed,
  } = await checkIssues(config, createCitationPolicy(config), stems, audience, {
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
