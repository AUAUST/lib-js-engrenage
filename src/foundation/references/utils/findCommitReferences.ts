import {
  closableIssueSource,
  commitKeywordSource,
} from "#foundation/references/constants";
import { parseIssueReference } from "#foundation/references/utils/parseIssueReference.ts";
import type { CommitReference } from "#foundation/references/types";

const referencePattern = new RegExp(
  String.raw`(?<![\w-])${commitKeywordSource}:?[ \t]+(?<issue>${closableIssueSource})`,
  "giu",
);

/**
 * The issues a commit message relates to wherever GitHub reads a keyword followed
 * by `#<n>` or `<owner>/<repo>#<n>`, prose included, `Towards` read alike.
 */
export function findCommitReferences(
  message: string,
): readonly CommitReference[] {
  const references: CommitReference[] = [];

  for (const { groups } of message.matchAll(referencePattern)) {
    const issue = parseIssueReference(groups?.["issue"] ?? "");

    if (issue !== undefined) {
      references.push({
        relation: groups?.["closes"] === undefined ? "towards" : "closes",
        issue,
      });
    }
  }

  return references;
}
