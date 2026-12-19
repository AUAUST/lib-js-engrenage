import type { IssueLocation } from "#tools/github/issues/contract/types";

const referencePattern = /^([\w.-]+\/[\w.-]+)#(\d+)$/;

/**
 * The issue the `<owner>/<repo>#<n>` value of a brief's `Issue:` line names.
 */
export function parseBriefedIssue(value: string): IssueLocation | undefined {
  const [, repository, number] = referencePattern.exec(value) ?? [];

  return repository === undefined
    ? undefined
    : { repository, number: Number(number) };
}
