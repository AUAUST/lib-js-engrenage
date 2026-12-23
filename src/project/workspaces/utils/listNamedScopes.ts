import type { Directories, Directory, PackageName } from "#types";

/**
 * Lists the scopes other than `scope` whose package `packages` names.
 */
export function listNamedScopes(
  names: ReadonlyMap<Directory, PackageName>,
  scope: Directory,
  packages: readonly PackageName[] = [],
): Directories {
  return names
    .entries()
    .filter(([other, name]) => {
      return other !== scope && packages.includes(name);
    })
    .map(([other]) => other)
    .toArray();
}
