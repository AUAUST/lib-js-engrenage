import type { IssueAudience } from "#tools/github/issues/contract/types/IssueAudience.ts";

export type IssueShapeAudience =
  | IssueAudience
  | "orchestrator"
  | "verification";
