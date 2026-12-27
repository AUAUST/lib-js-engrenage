import compare from "semver/functions/compare.js";
import gt from "semver/functions/gt.js";
import lte from "semver/functions/lte.js";
import valid from "semver/functions/valid.js";

import { toSorted } from "@auaust/toolkit/array";

import { readTextFile } from "#foundation/filesystem";
import {
  ChangelogFormatError,
  parseChangelog,
  type ChangelogRelease,
} from "#tools/changesets/changelog";
import { selectMigrationNotes } from "#tools/changesets/migrations/utils/selectMigrationNotes.ts";
import type { InstalledPackage } from "#tools/changesets/migrations/types";

/**
 * The releases of `installed`'s changelog after `from` up to `to`, by default
 * its version, oldest first, each with its breaking changes and those holding
 * a migration note.
 *
 * @throws {Error} `from` or `to` is no version, `to` is past the installed
 * version, or the changelog is missing or breaks the changelog format within
 * those releases, naming its path.
 */
export async function listMigrationNotes(
  installed: InstalledPackage,
  from: string,
  to: string = installed.version,
): Promise<readonly ChangelogRelease[]> {
  if (valid(from) === null) {
    throw new Error(`--from ${from} is no version`);
  }

  if (valid(to) === null) {
    throw new Error(`--to ${to} is no version`);
  }

  const { changelog, version } = installed;

  if (gt(to, version)) {
    throw new Error(
      `--to ${to} is past the installed version ${version} of ${installed.name}`,
    );
  }

  const markdown = await readTextFile(changelog);

  if (markdown == null) {
    throw new Error(`${installed.name} has no changelog at ${changelog}`);
  }

  try {
    const releases = parseChangelog(markdown, {
      reads: (release) => {
        return valid(release) !== null && gt(release, from) && lte(release, to);
      },
    });

    return selectMigrationNotes(
      toSorted(releases, (first, second) => {
        return compare(first.version, second.version);
      }),
    );
  } catch (error) {
    if (error instanceof ChangelogFormatError) {
      throw new Error(
        `${changelog} breaks the changelog format: ${error.message}`,
        { cause: error },
      );
    }

    throw error;
  }
}
