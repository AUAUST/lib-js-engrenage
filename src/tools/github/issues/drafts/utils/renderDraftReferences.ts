import { replaceOutsideCode } from "#foundation/markdown/index.ts";
import {
  renderReference,
  type IssueLocation,
} from "#tools/github/issues/contract/index.ts";
import { resolveIssueLocation } from "#tools/github/issues/drafts/utils/resolveIssueLocation.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";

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
