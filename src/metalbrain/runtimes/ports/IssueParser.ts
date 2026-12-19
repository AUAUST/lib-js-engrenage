/**
 * The issue the value of a brief's `Issue:` line names, as its repository and
 * number, or `undefined` when it names none; rejects when it names one of
 * an unknown repository.
 */
export type IssueParser = (
  value: string,
) => Promise<{ repository: string; number: number } | undefined>;
