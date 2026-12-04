import { getRunContext } from "#nexus/cli/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";
import {
  describeUncheckedInstances,
  describeUncheckedTests,
  resolveTscArguments,
} from "#tools/typescript/index.ts";
import type { ToolRuns } from "#workflows/cli/index.ts";

export default async function (args: string[]): Promise<ToolRuns> {
  const { reporter } = getRunContext();

  const {
    runs,
    skipped,
    skippedTests,
  } = await resolveTscArguments(await loadRunConfig(), args);

  const notice = describeUncheckedInstances(skipped);

  if (notice) {
    reporter.info(notice);
  }

  const warning = describeUncheckedTests(skippedTests);

  if (warning) {
    reporter.warn(warning);
  }

  return { runs };
}
