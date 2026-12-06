import { entries } from "@auaust/toolkit/object";

import { formatMarkdownTable } from "#foundation/markdown";
import { changeVerbs } from "#tools/changesets/changelog/constants";
import {
  breakingBumps,
  bumpLevels,
  stableVersion,
} from "#tools/changesets/constants";

const stages = {
  initial: `Below \`${stableVersion}\``,
  stable: `From \`${stableVersion}\``,
} satisfies Record<keyof typeof breakingBumps, string>;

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
    entries(bumpLevels).map(([level, uses]) => {
      const breaking = entries(breakingBumps)
        .filter(([, bump]) => {
          return bump === level;
        })
        .map(([stage]) => {
          return `${stages[stage]}, each breaking change`;
        });

      return [`\`${level}\``, [...breaking, ...uses].join(". ")];
    }),
  );

  return `${verbs}\n\n${bumps}`;
}
