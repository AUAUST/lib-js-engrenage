import { replaceOutsideCode } from "#foundation/markdown";
import { parseWorkReference, renderReference } from "#foundation/references";
import { textReferenceSource } from "#foundation/references/constants";
import { isForeignReference } from "#tools/github/issues/drafts/utils/isForeignReference.ts";
import { resolveIssueLocation } from "#tools/github/issues/drafts/utils/resolveIssueLocation.ts";
import type { IssueLocation } from "#tools/github/issues/contract";
import type { DraftsContext } from "#tools/github/issues/drafts/types";

export function renderDraftReferences(
  text: string,
  target: string,
  context: Pick<DraftsContext, "repository" | "registry">,
  numbers: ReadonlyMap<string, IssueLocation>,
): string {
  return replaceOutsideCode(
    text,
    new RegExp(textReferenceSource, "g"),
    (match) => {
      const parsed = parseWorkReference(match);

      return parsed !== undefined && isForeignReference(parsed, context)
        ? match
        : renderReference(
            resolveIssueLocation(match, context, numbers),
            target,
          );
    },
  );
}
