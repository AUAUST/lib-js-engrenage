import {
  parseProvides,
  type IssueFinding,
  type ParsedIssueBody,
} from "#tools/github/issues/contract/index.ts";
import { toDraftReference } from "#tools/github/issues/drafts/utils/toDraftReference.ts";

// @debt split out of `checkDrafts`, its only consumer, to meet the max-lines lint; `checkDrafts` holds several checks a smaller module each would own
export function noteUncheckedProvides(
  parsed: ParsedIssueBody,
  above: string | undefined,
): IssueFinding[] {
  return above === undefined || parseProvides(parsed).length === 0
    ? []
    : [
        {
          rule: "provides",
          message: `**Provides** not checked: the nearest plan, above \`${toDraftReference(above)}\`, is not local; claim it to check them.`,
          severity: "info",
        },
      ];
}
