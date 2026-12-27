import { styled, type ReportText } from "@auaust/extendo/reports";
import { join, map } from "@auaust/toolkit/array";

import type { GateEntry } from "#workflows/gate/types";

export function formatGateSummary(failures: readonly GateEntry[]): ReportText {
  return [
    styled("failure", "Failing steps:"),
    ` ${join(
      map(failures, ({ step }) => step),
      ", ",
    )}`,
  ];
}
