import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";
import type { Glob } from "#types/Glob.ts";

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

export { changesetsCli } from "#constants";
