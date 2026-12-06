import gt from "semver/functions/gt.js";
import lte from "semver/functions/lte.js";
import valid from "semver/functions/valid.js";

import { readTextFile } from "#foundation/filesystem";
import {
  ChangelogFormatError,
  parseChangelog,
  type ChangelogRelease,
} from "#tools/changesets/changelog";
import { selectMigrationNotes } from "#tools/changesets/migrations/utils/selectMigrationNotes.ts";
import type { InstalledPackage } from "#tools/changesets/migrations/types";

/**
 * The releases of `installed`'s changelog after `from` up to its version, each
 * with its breaking changes and those holding a migration note.
 *
 * @throws {Error} `from` is no version, or the changelog is missing or breaks
 * the changelog format within those releases, naming its path.
 */
export async function listMigrationNotes(
  installed: InstalledPackage,
  from: string,
): Promise<readonly ChangelogRelease[]> {
  if (valid(from) === null) {
    throw new Error(`--from ${from} is no version`);
  }

  const { changelog, version } = installed;

  const markdown = await readTextFile(changelog);

  if (markdown == null) {
    throw new Error(`${installed.name} has no changelog at ${changelog}`);
  }

  try {
    const releases = parseChangelog(markdown, {
      reads: (release) => {
        return (
          valid(release) !== null && gt(release, from) && lte(release, version)
        );
      },
    });

    return selectMigrationNotes(releases);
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
