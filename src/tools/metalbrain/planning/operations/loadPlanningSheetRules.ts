import { generatePlanningSheetRules } from "#metalbrain/planning";

/**
 * Generates the planning sheet's rule file, whatever the project's config.
 */
export function loadPlanningSheetRules() {
  return generatePlanningSheetRules();
}
