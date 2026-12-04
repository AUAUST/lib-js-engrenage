import type { IssueLocation } from "#tools/github/issues/contract/types";

export function isSameIssue(
  left: IssueLocation,
  right: IssueLocation,
): boolean {
  return (
    left.number === right.number &&
    left.repository.toLowerCase() === right.repository.toLowerCase()
  );
}
