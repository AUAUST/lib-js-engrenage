import { getRunContext } from "#nexus/cli/index";
import { checkIssues } from "#tools/github/index";
import { loadRunConfig } from "#tools/nexus/index";
import { readLinkedCheckouts } from "#tools/pnpm/index";

export default async function (
  stems: readonly string[],
  {
    for: audience,
    checkout,
  }: { for: "worker" | "debugger"; checkout: readonly string[] },
): Promise<void> {
  const config = await loadRunConfig();

  const { lines, passed } = await checkIssues(config, stems, audience, {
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
