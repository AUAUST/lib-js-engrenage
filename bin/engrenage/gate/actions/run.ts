import { getRunContext } from "@auaust/extendo";

import { loadRunConfig, withFindings } from "#tools/extendo";
import {
  deferGateFailures,
  formatGateCoverage,
  formatGateEntry,
  formatGateSummary,
  formatGateTimings,
  runGate,
  runMessageGate,
  type GateReport,
  type GateRunReport,
  type MessageGateReport,
} from "#workflows/gate";

async function checkMessage(
  message: string,
  audience: "everyone" | "agents",
): Promise<MessageGateReport> {
  const config = await loadRunConfig();

  if (audience === "everyone") {
    return runMessageGate(message, { audience, config });
  }

  const { attribution } = await config.resolve("agents");

  return runMessageGate(message, {
    audience,
    attribution,
    config,
  });
}

function printReport({ failures, warnings }: GateReport): boolean {
  const { reporter } = getRunContext();

  if (failures.length > 0) {
    reporter.error(formatGateSummary(failures));
  }

  for (const failure of failures) {
    reporter.error(formatGateEntry(failure));
  }

  for (const warning of warnings) {
    reporter.warn(formatGateEntry(warning));
  }

  if (failures.length > 0) {
    process.exitCode = 1;
  }

  return failures.length === 0;
}

export default async function ({
  all,
  defer,
  worktree,
  everyone,
  message,
  skip = [],
}: {
  all?: true | undefined;
  defer?: true | undefined;
  skip?: string[] | undefined;
  worktree?: true | undefined;
  everyone?: true | undefined;
  message?: string | undefined;
}): Promise<void> {
  const audience = everyone === true ? "everyone" : "agents";

  const { reporter } = getRunContext();

  if (message !== undefined) {
    const report = await checkMessage(message, audience);

    if (report.rewritten) {
      reporter.log("Rewrote the Closes and Towards lines in canonical form.");
    }

    printReport(report);

    return;
  }

  const config = await loadRunConfig();

  function check(): Promise<GateRunReport> {
    return runGate(config, {
      mode: all === true ? "all" : worktree === true ? "worktree" : "staged",
      audience,
      skip,
    });
  }

  const run = defer === true
    ? await check()
    : await withFindings(config, check);

  const report = defer === true ? await deferGateFailures(config, run) : run;

  if (printReport(report) && run.failures.length === 0) {
    reporter.complete(formatGateCoverage(report.checked, report.timings));
  }

  reporter.log(
    formatGateTimings(report.timings, { reused: report.checked.reused }),
  );
}
