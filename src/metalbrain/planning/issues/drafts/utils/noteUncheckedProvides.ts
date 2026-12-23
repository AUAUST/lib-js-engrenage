import { toDraftReference } from "#foundation/references";
import {
  parseProvides,
  type IssueFinding,
  type ParsedIssueBody,
} from "#metalbrain/planning/issues/contract";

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
