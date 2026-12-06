import { entries } from "@auaust/toolkit/object";

import { formatMarkdownTable } from "#foundation/markdown";
import { changeVerbs } from "#tools/changesets/changelog/constants";
import { bumpLevels } from "#tools/changesets/constants";

/**
 * The changelog verbs with the change each states, and the bump levels with when
 * each applies, as Markdown tables.
 */
export function renderChangesetConventions(): string {
  const verbs = formatMarkdownTable(
    ["Verb", "Change"],
    entries(changeVerbs).map(([verb, meaning]) => {
      return [`\`${verb}\``, meaning];
    }),
  );

  const bumps = formatMarkdownTable(
    ["Bump", "Applies to"],
    entries(bumpLevels).map(([level, use]) => {
      return [`\`${level}\``, use];
    }),
  );

  return `${verbs}\n\n${bumps}`;
}
