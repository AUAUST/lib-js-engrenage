import { getRunContext } from "#nexus/cli";
import { publishIssues } from "#tools/github";
import { createCitationPolicy } from "#tools/metalbrain";
import { loadRunConfig } from "#tools/nexus";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  const {
    lines,
    passed,
  } = await publishIssues(config, createCitationPolicy(config), stems);

  for (const line of lines) {
    getRunContext().reporter.log(line);
  }

  if (!passed) {
    process.exitCode = 1;
  }
}
