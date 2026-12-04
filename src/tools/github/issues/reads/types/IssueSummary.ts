import type { IssueLocation } from "#tools/github/issues/contract/index.ts";

export interface IssueSummary extends IssueLocation {
  readonly state: "open" | "closed";
  readonly type?: string | undefined;
  readonly title: string;
  readonly labels: readonly string[];
  readonly parent?: IssueLocation | undefined;
  readonly gist?: string | undefined;
}
