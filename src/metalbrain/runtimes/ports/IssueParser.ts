/**
 * The issue the value of a brief's `Issue:` line names, as its repository and
 * number, or `undefined` when it names none.
 */
export type IssueParser = (
  value: string,
) => { repository: string; number: number } | undefined;
