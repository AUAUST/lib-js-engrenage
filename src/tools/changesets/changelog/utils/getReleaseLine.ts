import { join, map } from "@auaust/toolkit/array";

import { formatChangeLine } from "#tools/changesets/changelog/utils/formatChangeLine.ts";
import { parseChangeset } from "#tools/changesets/changelog/utils/parseChangeset.ts";
import { changesetDirectory } from "#tools/changesets/constants";
import type {
  ChangeLine,
  ReleasedChangeset,
} from "#tools/changesets/changelog/types";

const hashLength = 9;

function readChanges({
  id,
  summary,
}: ReleasedChangeset): readonly ChangeLine[] {
  try {
    return parseChangeset(summary);
  } catch (error) {
    throw new Error(
      `Cannot render ${changesetDirectory}/${id}.md in the changelog format`,
      {
        cause: error,
      },
    );
  }
}

/**
 * Changesets' changelog hook: renders each change line of `changeset`'s summary
 * as a changelog line ending with the short hash of the commit that added the
 * changeset, when git knows it.
 *
 * @throws {Error} The summary breaks the changelog format.
 */
export function getReleaseLine(changeset: ReleasedChangeset): string {
  const hash = changeset.commit?.slice(0, hashLength);

  return join(
    map(readChanges(changeset), (change) => {
      return formatChangeLine(hash == null ? change : { ...change, hash });
    }),
    "\n",
  );
}
