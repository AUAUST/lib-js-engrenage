import type { ChangeLine } from "#tools/changesets/changelog/types/ChangeLine.ts";

/**
 * One `## <version>` section of a changelog, its changes in order.
 */
export interface ChangelogRelease {
  readonly version: string;
  readonly changes: readonly ChangeLine[];
}
