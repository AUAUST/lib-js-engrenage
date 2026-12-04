import { getRunContext } from "#nexus/cli/index.ts";
import { releaseIssues } from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  for (const { number, released } of await releaseIssues(config, stems)) {
    getRunContext().reporter.log(
      `#${number}: ${released ? "released" : "not claimed"}`,
    );
  }
}
