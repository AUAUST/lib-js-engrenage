import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { CachedList } from "#tools/github/issues/reads/types/CachedList.ts";
import type { CachedRelation } from "#tools/github/issues/reads/types/CachedRelation.ts";

export interface CachedIssue extends IssueLocation {
  readonly title: string;
  readonly state: "open" | "closed";
  readonly stateReason?: string | undefined;
  readonly type?: string | undefined;
  readonly labels: readonly string[];
  readonly fields: Readonly<
    Record<string, string | number | readonly string[]>
  >;
  readonly parent?: IssueLocation | undefined;
  readonly subIssues: readonly CachedRelation[];
  readonly blockedBy: readonly CachedRelation[];
  readonly etags: {
    readonly [List in CachedList | "issue"]?: string | undefined;
  };
}
