import { replaceOutsideCode } from "#foundation/markdown";
import { renderReference } from "#foundation/references";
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
    /(?<![\w/&])#\d+\b|#\{[^{}\s]+\}/g,
    (match) => {
      return renderReference(
        resolveIssueLocation(match, context, numbers),
        target,
      );
    },
  );
}
