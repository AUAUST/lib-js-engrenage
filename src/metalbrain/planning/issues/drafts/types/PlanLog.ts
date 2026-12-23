import type {
  IssueLocation,
  PlanningLog,
} from "#metalbrain/planning/issues/contract";

export interface PlanLog extends PlanningLog {
  readonly plan: IssueLocation;
}
