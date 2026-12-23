import type { CachedComment } from "#metalbrain/planning/issues/reads/types/CachedComment.ts";
import type { CachedIssue } from "#metalbrain/planning/issues/reads/types/CachedIssue.ts";

export interface IssueCopy {
  readonly issue: CachedIssue;
  readonly body: string;
  readonly comments: readonly CachedComment[];
}
