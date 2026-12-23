import type { PlanningLog } from "#metalbrain/planning/issues/contract/types";

/**
 * The comment body holding `log`, opening with its name, which `readPlanningLog`
 * reads it by.
 */
export function renderPlanningLog({ name, lines }: PlanningLog): string {
  return [name, "", ...lines].join("\n");
}
