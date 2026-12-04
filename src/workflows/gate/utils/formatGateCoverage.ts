import { flatMap } from "@auaust/toolkit/array";

import { styled, type ReportText } from "#nexus/reports/index.ts";
import { listStageGroups } from "#workflows/gate/utils/listStageGroups.ts";
import type { GateCoverage } from "#workflows/gate/types/GateCoverage.ts";
import type { GateTimings } from "#workflows/gate/types/GateTimings.ts";

function formatScope(scope: GateCoverage["scope"]): string {
  if (scope === "project") {
    return "the whole project";
  }

  return scope === 1 ? "1 changed file" : `${scope} changed files`;
}

/**
 * States what a passing run checked: the steps its `timings` name, in the order
 * their groups started, over its scope.
 */
export function formatGateCoverage(
  { scope, reused }: GateCoverage,
  { groups }: GateTimings,
): ReportText {
  if (scope === 0) {
    return "Gate checked nothing: no change to check";
  }

  if (reused) {
    return [
      styled("success", "Gate passed:"),
      ` an earlier run passed the same ${formatScope(scope)}`,
    ];
  }

  const steps = flatMap(listStageGroups(groups), (group) => {
    return group.steps.map(({ name }) => name);
  });

  if (steps.length === 0) {
    return `Gate checked nothing: no step applies to ${formatScope(scope)}`;
  }

  return [
    styled("success", "Gate passed:"),
    ` ${steps.join(", ")} on ${formatScope(scope)}`,
  ];
}
