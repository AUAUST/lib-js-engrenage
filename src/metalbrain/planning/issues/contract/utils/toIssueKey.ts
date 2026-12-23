import type { IssueLocation } from "#metalbrain/planning/issues/contract/types";

export function toIssueKey({ repository, number }: IssueLocation): string {
  return `${repository.toLowerCase()}#${number}`;
}
