import type { docReaches, docRequirements } from "#project/docs/constants.ts";

/**
 * The doc budget of a tier: word caps of a doc's description by position, the
 * severity of a missing doc and the reach making a symbol user-facing.
 */
export interface DocBudget {
  readonly declaration: number;
  readonly member: number;
  readonly require: (typeof docRequirements)[number];
  readonly reach: (typeof docReaches)[number];
}
