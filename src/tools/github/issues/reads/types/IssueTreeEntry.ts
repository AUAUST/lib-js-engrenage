import type { ClosedSubIssue } from "#tools/github/issues/reads/types/ClosedSubIssue";
import type { IssueTreeRead } from "#tools/github/issues/reads/types/IssueTreeRead";

export type IssueTreeEntry = IssueTreeRead | ClosedSubIssue;
