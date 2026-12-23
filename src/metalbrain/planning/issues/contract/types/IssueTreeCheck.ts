import type { IssueCheckout } from "#metalbrain/planning/issues/contract/types/IssueCheckout.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract/types/IssueLocation.ts";
import type { ReadyIssue } from "#metalbrain/planning/issues/contract/types/ReadyIssue.ts";
import type { WalkedIssue } from "#metalbrain/planning/issues/contract/types/WalkedIssue.ts";

export interface IssueTreeCheck {
  readonly repository: string;
  readonly checkouts: readonly IssueCheckout[];
  readonly issues: readonly WalkedIssue[];
  readonly ready: readonly ReadyIssue[];
  readonly planningDue: readonly IssueLocation[];
  readonly finished: boolean;
}
