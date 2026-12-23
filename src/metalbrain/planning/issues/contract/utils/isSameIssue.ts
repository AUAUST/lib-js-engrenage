import { toIssueKey } from "#metalbrain/planning/issues/contract/utils/toIssueKey.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract/types";

export function isSameIssue(
  left: IssueLocation,
  right: IssueLocation,
): boolean {
  return toIssueKey(left) === toIssueKey(right);
}
