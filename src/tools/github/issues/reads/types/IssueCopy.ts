import type { CachedIssue } from "#tools/github/issues/reads/types/CachedIssue";

export interface IssueCopy {
  readonly issue: CachedIssue;
  readonly body: string;
}
