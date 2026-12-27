import { join, map } from "@auaust/toolkit/array";

import { formatChangeLine } from "#tools/changesets/changelog/utils/formatChangeLine.ts";
import type {
  ReleasedChangeset,
  UpdatedDependency,
} from "#tools/changesets/changelog/types";

/**
 * Changesets' changelog hook for the workspace dependencies a release updates:
 * one `Change` line per dependency naming its new version, nothing without any.
 */
export function getDependencyReleaseLine(
  _changesets: readonly ReleasedChangeset[],
  dependencies: readonly UpdatedDependency[],
): string {
  return join(
    map(dependencies, ({ name, newVersion }) => {
      return formatChangeLine({
        verb: "Change",
        breaking: false,
        description: `the \`${name}\` dependency to \`${newVersion}\``,
      });
    }),
    "\n",
  );
}
