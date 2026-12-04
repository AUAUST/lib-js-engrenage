import { getRunContext } from "#nexus/cli/index.ts";
import { claimIssues } from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  for (const stem of await claimIssues(config, stems)) {
    getRunContext().reporter.log(`${stem}: claimed`);
  }
}
