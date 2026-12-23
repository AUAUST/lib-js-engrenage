import { isSameIssue } from "#metalbrain/planning/issues/contract/utils/isSameIssue.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract/types";

export function includesIssue(
  list: readonly IssueLocation[],
  location: IssueLocation,
): boolean {
  return list.some((entry) => isSameIssue(entry, location));
}
