import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import { releaseIssues } from "#tools/github";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (stems: readonly string[]): Promise<void> {
  const host = await loadPlanningHost(await loadRunConfig());

  for (const { number, released } of await releaseIssues(host, stems)) {
    getRunContext().reporter.log(
      `#${number}: ${released ? "released" : "not claimed"}`,
    );
  }
}
