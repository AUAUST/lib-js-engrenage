import type {
  IssueLocation,
  PlanningLog,
} from "#tools/github/issues/contract/index.ts";

export interface PlanLog extends PlanningLog {
  readonly plan: IssueLocation;
}
