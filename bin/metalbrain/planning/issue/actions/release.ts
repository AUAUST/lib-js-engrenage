import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import { releaseIssues } from "#tools/github";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  for (const { number, released } of await releaseIssues(config, stems)) {
    getRunContext().reporter.log(
      `#${number}: ${released ? "released" : "not claimed"}`,
    );
  }
}
