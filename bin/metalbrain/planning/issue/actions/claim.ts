import { getRunContext } from "#nexus/cli";
import { claimIssues } from "#tools/github";
import { loadRunConfig } from "#tools/nexus";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  for (const stem of await claimIssues(config, stems)) {
    getRunContext().reporter.log(`${stem}: claimed`);
  }
}
