import { raw } from "@auaust/toolkit/string";

import {
  parseIssueReference,
  type CommitReference,
} from "#foundation/references";
import { commitKeywordSource } from "#foundation/references/constants";

const tokenPattern = new RegExp(
  raw`${commitKeywordSource}(?![\w./-]):?|[^\s,]+`,
  "giu",
);

/**
 * Reads a line holding only keywords, each before one or more issues in any
 * reference form, split by spaces or commas; `undefined` for any other line.
 */
export function parseCommitReferenceLine(
  line: string,
): readonly CommitReference[] | undefined {
  const references: CommitReference[] = [];

  let relation: CommitReference["relation"] | undefined;
  let pending = true;

  for (const { 0: token, groups } of line.matchAll(tokenPattern)) {
    const keyword = groups?.["closes"] !== undefined
      ? "closes"
      : groups?.["towards"] !== undefined
        ? "towards"
        : undefined;

    if (keyword !== undefined) {
      if (relation !== undefined && pending) {
        return;
      }

      relation = keyword;
      pending = true;

      continue;
    }

    const issue = parseIssueReference(token);

    if (relation === undefined || issue === undefined) {
      return;
    }

    references.push({ relation, issue });
    pending = false;
  }

  return pending ? undefined : references;
}
