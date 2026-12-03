import { styled, type ReportText } from "#nexus/reports/index";
import type { GateEntry } from "#workflows/gate/types/GateEntry";

export function formatGateSummary(failures: readonly GateEntry[]): ReportText {
  return [
    styled("failure", "Failing steps:"),
    ` ${failures.map(({ step }) => step).join(", ")}`,
  ];
}
