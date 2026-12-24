import type { ReferenceContext } from "#foundation/references";
import type { IssueCheckout } from "#metalbrain/planning/issues/contract";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

/**
 * What checking an agent's brief reads of the checkout it is sent to, each part
 * loaded only once the brief needs it.
 */
export interface BriefHost {
  /**
   * The context the brief's issue references resolve in.
   */
  loadReferences(): Promise<ReferenceContext>;
  /**
   * Planning's host, by the options of the checkout dispatching the agent.
   */
  loadPlanning(): Promise<PlanningHost>;
  /**
   * The checkouts whose commits count for the brief's issues.
   */
  loadCheckouts(): Promise<readonly IssueCheckout[]>;
}
