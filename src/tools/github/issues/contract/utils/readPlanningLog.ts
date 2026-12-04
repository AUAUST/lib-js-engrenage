import { planningLogs } from "#tools/github/issues/contract/constants.ts";
import { listLogLines } from "#tools/github/issues/contract/utils/listLogLines.ts";
import type { PlanningLog } from "#tools/github/issues/contract/types/PlanningLog.ts";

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
