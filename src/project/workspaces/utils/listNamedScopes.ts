import { flatMap, includes } from "@auaust/toolkit/array";

import type { Directories, Directory, PackageName } from "#types";

/**
 * Lists the scopes other than `scope` whose package `packages` names.
 */
export function listNamedScopes(
  names: ReadonlyMap<Directory, PackageName>,
  scope: Directory,
  packages: readonly PackageName[] = [],
): Directories {
  return flatMap([...names], ([other, name]) => {
    return other !== scope && includes(packages, name) ? [other] : [];
  });
}
