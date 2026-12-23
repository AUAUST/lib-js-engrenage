import type { ClosedSubIssue } from "#metalbrain/planning/issues/reads/types/ClosedSubIssue.ts";
import type { IssueTreeRead } from "#metalbrain/planning/issues/reads/types/IssueTreeRead.ts";

export type IssueTreeEntry = IssueTreeRead | ClosedSubIssue;
