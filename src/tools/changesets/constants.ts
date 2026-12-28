import { filter, join, map } from "@auaust/toolkit/array";
import { entries, freeze } from "@auaust/toolkit/object";
import type { InstructionDefinition } from "@auaust/metalbrain/instructions";

import {
  changesetsChangelogGithub,
  changesetsCli,
  engrenage,
  instructionVersion,
} from "#constants";
import {
  changeVerbs,
  migrationCaps,
} from "#tools/changesets/changelog/constants";
import type { Directory, File, Glob } from "#types";

/**
 * Where changesets keeps its config and the pending release notes.
 */
export const changesetDirectory = ".changeset" satisfies Directory;

/**
 * Changesets config that sync writes, relative to the project root.
 */
export const configFile = `${changesetDirectory}/config.json` satisfies File;

/**
 * Changelog changesets generates in each released package.
 */
export const changelogFile = "CHANGELOG.md" satisfies File;

/**
 * Matches the generated changelogs of every package in the project.
 */
export const changelogGlob = `**/${changelogFile}` satisfies Glob;

/**
 * Changelog formatter sync sets in `.changeset/config.json`: engrenage's
 * own changelog format.
 */
export const changelogFormatter = `${engrenage}/changesets/changelog` as const;

/**
 * Formatters sync replaces with engrenage's, as no project's own choice:
 * changesets' default and the GitHub formatter engrenage's projects used before.
 */
export const replacedChangelogFormatters: readonly string[] = [
  `${changesetsCli}/changelog`,
  changesetsChangelogGithub,
];

/**
 * The version from which a package is stable: below it, its public API may still
 * change without a major bump.
 */
export const stableVersion = "1.0.0";

/**
 * The bump each breaking change takes, while a package is below `stableVersion`
 * and from it.
 */
export const breakingBumps = freeze({
  initial: "minor",
  stable: "major",
} satisfies Record<string, keyof typeof bumpLevels>);

/**
 * Each bump level a changeset takes, with when it applies to changes other than
 * those `breakingBumps` assigns it.
 */
export const bumpLevels = freeze({
  major: freeze([]),
  minor: freeze([]),
  patch: freeze([`Below \`${stableVersion}\`, every other change`]),
});

const stages = {
  initial: `Below \`${stableVersion}\``,
  stable: `From \`${stableVersion}\``,
} satisfies Record<keyof typeof breakingBumps, string>;

const verbRows = map(entries(changeVerbs), ([verb, meaning]) => {
  return `| \`${verb}\` | ${meaning} |`;
});

const bumpRows = map(entries(bumpLevels), ([level, uses]) => {
  const breaking = map(
    filter(entries(breakingBumps), ([, bump]) => bump === level),
    ([stage]) => `${stages[stage]}, each breaking change`,
  );

  return `| \`${level}\` | ${join([...breaking, ...uses], ". ")} |`;
});

/**
 * The changelog verbs and bump levels as Markdown tables, then how `<Verb>!`
 * lines tie to the breaking bump and the caps of a `Migrate:` note.
 */
export const changesetConventions = `| Verb | Change |
| --- | --- |
${join(verbRows, "\n")}

| Bump | Applies to |
| --- | --- |
${join(bumpRows, "\n")}

A changeset bumping a package to the bump its breaking changes take holds a \`<Verb>!\` line, and one holding a \`<Verb>!\` line bumps a package to at least that bump.

A \`Migrate:\` note holds at most ${migrationCaps.words} words, code spans and paths included, and ${migrationCaps.steps} numbered steps.`;

/**
 * The instruction entries on changesets, contributed while a project uses them.
 */
export const changesetInstructions = freeze({
  version: instructionVersion,
  entries: [
    {
      kind: "rule",
      name: "changesets",
      category: "tools-dependencies",
      title: "Changesets",
      description: "Write release changesets.",
      paths: [`${changesetDirectory}/**`],
      body: {
        text: "rules/changesets",
        slots: {
          conventions: {
            kind: "value",
            value: changesetConventions,
          },
        },
      },
    },
  ],
} as const satisfies {
  readonly version: string;
  readonly entries: readonly InstructionDefinition[];
});

export { changesetsCli } from "#constants";
