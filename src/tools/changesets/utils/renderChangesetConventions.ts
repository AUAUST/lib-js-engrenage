import { entries } from "@auaust/toolkit/object";

import { formatMarkdownTable } from "#foundation/markdown";
import {
  changeVerbs,
  migrationCaps,
} from "#tools/changesets/changelog/constants";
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
 * The changelog verbs and bump levels as Markdown tables, then how `<Verb>!`
 * lines tie to the breaking bump and the caps of a `Migrate:` note.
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

  const marks = "A changeset bumping a package to the bump its breaking changes take holds a `<Verb>!` line, and one holding a `<Verb>!` line bumps a package to at least that bump.";

  const caps = `A \`Migrate:\` note holds at most ${migrationCaps.words} words, code spans and paths included, and ${migrationCaps.steps} numbered steps.`;

  return [verbs, bumps, marks, caps].join("\n\n");
}
