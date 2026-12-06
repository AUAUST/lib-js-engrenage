import lt from "semver/functions/lt.js";
import valid from "semver/functions/valid.js";
import { picklist, record, safeParse, string } from "valibot";
import { parseDocument } from "yaml";

import { isString } from "@auaust/toolkit";
import { entries } from "@auaust/toolkit/object";

import { splitFrontmatter } from "#foundation/markdown";
import { checkChangesetSummary } from "#tools/changesets/changelog";
import { breakingBumps, stableVersion } from "#tools/changesets/constants";
import type { PackageName } from "#types";

const bumpRanks = ["none", "patch", "minor", "major"] as const;

const releasesSchema = record(string(), picklist(bumpRanks));

type Bump = (typeof bumpRanks)[number];

function getBreakingBump(version: string): Bump {
  return breakingBumps[lt(version, stableVersion) ? "initial" : "stable"];
}

function readReleases(yaml: string): Record<string, Bump> | string {
  const document = parseDocument(yaml);

  const [error] = document.errors;

  if (error != null) {
    return `Its frontmatter is no valid YAML: ${error.message}`;
  }

  const result = safeParse(releasesSchema, document.toJS() ?? {});

  return result.success
    ? result.output
    : "Its frontmatter maps no package name to `major`, `minor`, `patch` or `none`";
}

function checkBumps(
  releases: Record<string, Bump>,
  breaking: boolean,
  versions: ReadonlyMap<PackageName, string | undefined>,
): string[] {
  const problems: string[] = [];

  let breaks = false;

  for (const [name, bump] of entries(releases)) {
    const version = versions.get(name);

    if (version == null || valid(version) == null) {
      problems.push(
        `It bumps ${name}, which is no package of the project with a valid version`,
      );

      continue;
    }

    const level = getBreakingBump(version);

    breaks ||= bumpRanks.indexOf(bump) >= bumpRanks.indexOf(level);

    if (bump === level && !breaking) {
      problems.push(
        `It bumps ${name} ${version} to \`${bump}\`, its breaking level, with no \`<Verb>!\` line`,
      );
    }
  }

  if (breaking && !breaks && problems.length === 0) {
    problems.push(
      `It holds a \`<Verb>!\` line but bumps no package to its breaking level: \`${breakingBumps.initial}\` below \`${stableVersion}\`, \`${breakingBumps.stable}\` from it`,
    );
  }

  return problems;
}

/**
 * Lists each way a changeset file breaks the changeset format: its frontmatter,
 * its summary's lines, and its bumps against its `!` lines, by each package's
 * version in `versions`.
 */
export function checkChangeset(
  content: string,
  versions: ReadonlyMap<PackageName, string | undefined>,
): readonly string[] {
  const split = splitFrontmatter(content);

  if (split.kind !== "closed") {
    return ["It opens with no `---` frontmatter naming the packages it bumps"];
  }

  const releases = readReleases(split.yaml);

  if (isString(releases)) {
    return [releases];
  }

  const offset = split.source.split(/\r?\n/u).length - 1;

  const { changes, problems } = checkChangesetSummary(split.body, offset + 1);

  if (problems.length > 0) {
    return problems.map(({ message }) => message);
  }

  if (changes.length === 0) {
    return entries(releases).length === 0
      ? []
      : ["Its summary holds no `- <Verb> <change>` line"];
  }

  return checkBumps(
    releases,
    changes.some(({ breaking }) => breaking),
    versions,
  );
}
