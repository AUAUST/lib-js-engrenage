import { newDraftPrefix } from "#foundation/references/constants";
import { parseIssueReference } from "#foundation/references/utils/parseIssueReference.ts";
import { parseStem } from "#foundation/references/utils/parseStem.ts";
import type { WorkReference } from "#foundation/references/types";

/**
 * Reads a reference to an issue or a new issue's draft: each form of an issue,
 * then `new-<slug>`, `<slug>` and `<short>.new-<slug>`, bare or as `#{…}`.
 */
export function parseWorkReference(text: string): WorkReference | undefined {
  const stem = /^#\{([^{}]+)\}$/.exec(text)?.[1] ?? text;

  const start = stem.lastIndexOf(".") + 1;

  return (
    parseIssueReference(text) ??
    parseStem(stem) ??
    parseStem(`${stem.slice(0, start)}${newDraftPrefix}${stem.slice(start)}`)
  );
}
