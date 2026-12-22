import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import { claimIssues } from "#tools/github";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  for (const stem of await claimIssues(config, stems)) {
    getRunContext().reporter.log(`${stem}: claimed`);
  }
}
