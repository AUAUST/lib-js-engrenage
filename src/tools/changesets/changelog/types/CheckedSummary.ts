import type { ChangelogFormatError } from "#tools/changesets/changelog/errors/ChangelogFormatError.ts";
import type { ChangeLine } from "#tools/changesets/changelog/types/ChangeLine.ts";

/**
 * A changeset summary read strictly: the change lines the parser reads from it,
 * and each place it breaks the changelog format.
 */
export interface CheckedSummary {
  readonly changes: readonly ChangeLine[];
  readonly problems: readonly ChangelogFormatError[];
}
