import type {
  IssueLocation,
  PlanningLog,
} from "#tools/github/issues/contract/index";

export interface PlanLog extends PlanningLog {
  readonly plan: IssueLocation;
}
