import type { Reporter } from "@auaust/extendo/reports";

import type { FindingReporter } from "#foundation/options";

/**
 * Prints the warnings on options through `reporter`, leaving out the notices.
 */
export function createFindingReporter(reporter: Reporter): FindingReporter {
  return (finding) => {
    if (finding.severity === "warning") {
      reporter.warn(finding.message);
    }
  };
}
