import { styled, type ReportText } from "@auaust/extendo/reports";

import type { GateEntry } from "#workflows/gate/types";

export function formatGateSummary(failures: readonly GateEntry[]): ReportText {
  return [
    styled("failure", "Failing steps:"),
    ` ${failures.map(({ step }) => step).join(", ")}`,
  ];
}
