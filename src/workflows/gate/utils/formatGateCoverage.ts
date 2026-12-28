import { styled, type ReportText } from "@auaust/extendo/reports";
import { flatMap, join, map } from "@auaust/toolkit/array";

import { listStageGroups } from "#workflows/gate/utils/listStageGroups.ts";
import type { GateCoverage, GateTimings } from "#workflows/gate/types";

function formatScope(scope: GateCoverage["scope"]): string {
  if (scope === "project") {
    return "the whole project";
  }

  return scope === 1 ? "1 changed file" : `${scope} changed files`;
}

/**
 * States what a passing run checked: each step its `timings` name once, in the
 * order their groups started, over its scope.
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

  const steps = new Set(
    flatMap(listStageGroups(groups), (group) => {
      return map(group.steps, ({ name }) => name);
    }),
  );

  if (steps.size === 0) {
    return `Gate checked nothing: no step applies to ${formatScope(scope)}`;
  }

  return [
    styled("success", "Gate passed:"),
    ` ${join([...steps], ", ")} on ${formatScope(scope)}`,
  ];
}
