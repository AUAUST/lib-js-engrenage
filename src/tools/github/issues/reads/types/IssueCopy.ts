import type { CachedComment } from "#tools/github/issues/reads/types/CachedComment";
import type { CachedIssue } from "#tools/github/issues/reads/types/CachedIssue";

export interface IssueCopy {
  readonly issue: CachedIssue;
  readonly body: string;
  readonly comments: readonly CachedComment[];
}
