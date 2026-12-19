import { issueUrlSource, numberSource } from "#foundation/references/constants";
import type { IssueReference } from "#foundation/references/types";

const argumentPattern = new RegExp(
  `^(?:${issueUrlSource}|#?(${numberSource})$)`,
);

/**
 * Reads an issue as the `gh` command takes it: `<n>`, `#<n>` or its GitHub URL,
 * whatever follows the URL's number.
 */
export function parseGhReference(text: string): IssueReference | undefined {
  const match = argumentPattern.exec(text);

  if (match === null) {
    return;
  }

  const [, repository, urlNumber, number] = match;

  return {
    kind: "issue",
    repository,
    number: Number(urlNumber ?? number),
  };
}
