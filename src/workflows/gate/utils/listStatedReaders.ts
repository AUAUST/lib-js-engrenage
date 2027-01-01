import { filter, flatMap, some } from "@auaust/toolkit/array";

import type { File, Files } from "#types";
import type { ReadStatement } from "#workflows/gate/types";

/**
 * Names of the only steps reading each of `files` the `statements` cover, leaving
 * out those no statement covers or every step reads.
 */
export function listStatedReaders(
  statements: readonly ReadStatement[],
  files: Files,
): ReadonlyMap<File, ReadonlySet<string>> {
  return new Map(
    flatMap(files, (file) => {
      const covering = filter(statements, ({ matches }) => matches(file));

      if (
        covering.length === 0 ||
        some(covering, ({ readers }) => readers === undefined)
      ) {
        return [];
      }

      const names = flatMap(covering, ({ readers }) => {
        return readers ?? [];
      });

      return [[file, new Set(names)] as const];
    }),
  );
}
