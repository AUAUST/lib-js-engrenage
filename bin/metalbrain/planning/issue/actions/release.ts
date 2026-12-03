import { getRunContext } from "#nexus/cli/index";
import { releaseIssues } from "#tools/github/index";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (stems: readonly string[]): Promise<void> {
  const config = await loadRunConfig();

  for (const { number, released } of await releaseIssues(config, stems)) {
    getRunContext().reporter.log(
      `#${number}: ${released ? "released" : "not claimed"}`,
    );
  }
}
