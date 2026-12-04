import type { ClosedSubIssue } from "#tools/github/issues/reads/types/ClosedSubIssue.ts";
import type { IssueTreeRead } from "#tools/github/issues/reads/types/IssueTreeRead.ts";

export type IssueTreeEntry = IssueTreeRead | ClosedSubIssue;
