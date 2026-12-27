import { toNumber } from "@auaust/toolkit/number";
import { raw } from "@auaust/toolkit/string";

import {
  issueUrlSource,
  numberSource,
  qualifiedIssueSource,
} from "#foundation/references/constants";
import { isSlug } from "#foundation/references/utils/isSlug.ts";
import type { IssueReference } from "#foundation/references/types";

const fullPattern = new RegExp(
  `^(?:${issueUrlSource}/?|${qualifiedIssueSource})$`,
);

const stemPattern = new RegExp(raw`^(?:([^.]+)\.)?(${numberSource})$`);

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
      repository: urlRepository ?? repository,
      number: toNumber(urlNumber ?? number),
    };
  }

  const [, bare, marked] = markedStemPattern.exec(text) ?? [];

  const [, repository, number] = stemPattern.exec(bare ?? marked ?? text) ?? [];

  if (
    number === undefined ||
    (repository !== undefined && !isSlug(repository))
  ) {
    return;
  }

  return {
    repository,
    number: toNumber(number),
  };
}
