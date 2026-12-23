import type { IssueAudience } from "#metalbrain/planning/issues/contract/types/IssueAudience.ts";

export type IssueShapeAudience =
  | IssueAudience
  | "orchestrator"
  | "verification";
