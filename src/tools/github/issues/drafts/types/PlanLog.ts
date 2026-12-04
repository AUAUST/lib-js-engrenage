import type { IssueLocation, PlanningLog } from "#tools/github/issues/contract";

export interface PlanLog extends PlanningLog {
  readonly plan: IssueLocation;
}
