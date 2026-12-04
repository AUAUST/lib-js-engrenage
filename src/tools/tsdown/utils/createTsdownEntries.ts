import { entries } from "@auaust/toolkit/object";

import type { PathAliases } from "#project/tsconfig/index.ts";
import type { Entries } from "#tools/tsdown/types/Entries.ts";

/**
 * Merges package entries and command entries into one record.
 *
 * @throws {Error} A command entry takes the name of a package entry.
 */
export function createTsdownEntries(
  pathAliases: PathAliases,
  bins: Entries,
): Entries {
  const tsdownEntries: Entries = {};

  for (const { name, path } of pathAliases) {
    tsdownEntries[name] = path;
  }

  for (const [name, path] of entries(bins)) {
    const entryPath = tsdownEntries[name];

    if (entryPath !== undefined) {
      throw new Error(
        `Bin entry '${name}' conflicts with the package entry '${entryPath}'`,
      );
    }

    tsdownEntries[name] = path;
  }

  return tsdownEntries;
}
