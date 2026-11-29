import { hasOwn } from "@auaust/toolkit/object";

import { entrySections } from "#tools/github/issues/contract/constants";
import { parseIssueList } from "#tools/github/issues/contract/utils/parseIssueList";
import type { IssueFinding } from "#tools/github/issues/contract/types/IssueFinding";
import type { ParsedIssueBody } from "#tools/github/issues/contract/types/ParsedIssueBody";

export function checkEntrySections({
  sections,
}: Pick<ParsedIssueBody, "sections">): IssueFinding[] {
  return sections.flatMap(({ name, content }) => {
    if (!hasOwn(entrySections, name) || content === "") {
      return [];
    }

    const list = parseIssueList(content);

    return list.bulleted && !list.nested
      ? []
      : {
          rule: "entry-format",
          message: `**${name}** must be a flat bulleted list, each item ${entrySections[name]}: rewrite it.`,
        };
  });
}
