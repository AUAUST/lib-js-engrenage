import {
  issueUrlSource,
  qualifiedIssueSource,
} from "#foundation/references/constants";
import { parseStem } from "#foundation/references/utils/parseStem.ts";
import type { IssueReference } from "#foundation/references/types";

const fullPattern = new RegExp(
  `^(?:${issueUrlSource}/?|${qualifiedIssueSource})$`,
);

const markedStemPattern = /^#(?:(\d+)|\{([^{}]+)\})$/;

/**
 * Reads a reference to an issue in every form one takes: `<n>`, `#<n>`,
 * `<short>.<n>`, `<owner>/<repo>#<n>`, its GitHub URL, and `#{<short>.<n>}`
 * as text writes it.
 */
export function parseIssueReference(text: string): IssueReference | undefined {
  const full = fullPattern.exec(text);

  if (full !== null) {
    const [, urlRepository, urlNumber, repository, number] = full;

    return {
      kind: "issue",
      repository: urlRepository ?? repository,
      number: Number(urlNumber ?? number),
    };
  }

  const [, number, stem] = markedStemPattern.exec(text) ?? [];

  const parsed = parseStem(number ?? stem ?? text);

  return parsed?.kind === "issue" ? parsed : undefined;
}
