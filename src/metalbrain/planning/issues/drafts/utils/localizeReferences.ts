import { replaceOutsideCode } from "#foundation/markdown";
import { parseIssueReference } from "#foundation/references";
import { textReferenceSource } from "#foundation/references/constants";
import { isForeignReference } from "#metalbrain/planning/issues/drafts/utils/isForeignReference.ts";
import { toLocalReference } from "#metalbrain/planning/issues/drafts/utils/toLocalReference.ts";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";

/**
 * `text` published in `source`, each reference to an issue of the current or a
 * registered repository in its canonical form for a draft of `source`.
 */
export function localizeReferences(
  text: string,
  source: string | undefined,
  context: Pick<DraftsContext, "repository" | "registry">,
): string {
  return replaceOutsideCode(
    text,
    new RegExp(textReferenceSource, "g"),
    (match) => {
      const parsed = match.startsWith("#{")
        ? undefined
        : parseIssueReference(match);

      const repository = parsed?.repository ?? source;

      if (
        parsed === undefined ||
        repository === undefined ||
        isForeignReference({ ...parsed, repository }, context)
      ) {
        return match;
      }

      return toLocalReference(
        { repository, number: parsed.number },
        source,
        context,
      );
    },
  );
}
