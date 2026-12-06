import {
  changesetsChangelogGithub,
  changesetsCli,
  engrenage,
} from "#constants";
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

export { changesetsCli } from "#constants";
