import type { IssueRead } from "#tools/github/issues/reads/types/IssueRead";
import type { IssueTreeEntry } from "#tools/github/issues/reads/types/IssueTreeEntry";

export interface IssueTreeRead {
  readonly kind: "read";
  readonly reference: string;
  readonly read: IssueRead;
  readonly subIssues: readonly IssueTreeEntry[];
}
