import { getRunContext } from "#nexus/cli/index";
import { claimIssues } from "#tools/github/index";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  for (const stem of await claimIssues(config, stems)) {
    getRunContext().reporter.log(`${stem}: claimed`);
  }
}
