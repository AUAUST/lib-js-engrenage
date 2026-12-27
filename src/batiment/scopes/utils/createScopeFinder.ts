import { filter, find, sort } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import { rootScope } from "#batiment/scopes/constants";
import type { Directory } from "#types";

/**
 * Creates the lookup of the scope a root-relative path belongs to: the nearest
 * of `scopes` at or above it, else the root.
 */
export function createScopeFinder(
  scopes: Iterable<Directory>,
): (path: string) => Directory {
  const nearestFirst = sort(
    filter([...scopes], (scope) => scope !== rootScope),
    (left, right) => right.length - left.length,
  );

  return function findScope(path) {
    return (
      find(nearestFirst, (scope) => {
        return path === scope || startsWith(path, `${scope}/`);
      }) ?? rootScope
    );
  };
}
