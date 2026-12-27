import { filter, join, map } from "@auaust/toolkit/array";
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
    map(entries(changeVerbs), ([verb, meaning]) => {
      return [`\`${verb}\``, meaning];
    }),
  );

  const bumps = formatMarkdownTable(
    ["Bump", "Applies to"],
    map(entries(bumpLevels), ([level, uses]) => {
      const breaking = map(
        filter(entries(breakingBumps), ([, bump]) => {
          return bump === level;
        }),
        ([stage]) => {
          return `${stages[stage]}, each breaking change`;
        },
      );

      return [`\`${level}\``, join([...breaking, ...uses], ". ")];
    }),
  );

  const marks = "A changeset bumping a package to the bump its breaking changes take holds a `<Verb>!` line, and one holding a `<Verb>!` line bumps a package to at least that bump.";

  const caps = `A \`Migrate:\` note holds at most ${migrationCaps.words} words, code spans and paths included, and ${migrationCaps.steps} numbered steps.`;

  return join([verbs, bumps, marks, caps], "\n\n");
}
