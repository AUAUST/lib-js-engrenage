import { replaceOutsideCode } from "#foundation/markdown";
import { parseWorkReference, renderReference } from "#foundation/references";
import { textReferenceSource } from "#foundation/references/constants";
import { isForeignReference } from "#metalbrain/planning/issues/drafts/utils/isForeignReference.ts";
import { resolveIssueLocation } from "#metalbrain/planning/issues/drafts/utils/resolveIssueLocation.ts";
import type { IssueLocation } from "#metalbrain/planning/issues/contract";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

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
