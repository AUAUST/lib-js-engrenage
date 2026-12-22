import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import {
  describeUncheckedInstances,
  describeUncheckedTests,
  resolveTscArguments,
} from "#tools/typescript";
import type { ToolRuns } from "#workflows/cli";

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
