import { planningLogs } from "#metalbrain/planning/issues/contract/constants";
import { listLogLines } from "#metalbrain/planning/issues/contract/utils/listLogLines.ts";
import type { PlanningLog } from "#metalbrain/planning/issues/contract/types";

/**
 * The planning log a comment body holds, named by its first line; `undefined`
 * when that line names none.
 */
export function readPlanningLog(body: string): PlanningLog | undefined {
  const [first = "", ...rest] = body.split("\n");

  const name = planningLogs.find((log) => log === first.trim());

  return name === undefined
    ? undefined
    : { name, lines: listLogLines(rest.join("\n")) };
}
