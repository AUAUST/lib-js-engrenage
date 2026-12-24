import type { BriefedIssue } from "#metalbrain/planning/issues/contract/types/BriefedIssue.ts";

export interface ReadyIssue extends BriefedIssue {
  readonly remainder: boolean;
  readonly followers: readonly BriefedIssue[];
}
