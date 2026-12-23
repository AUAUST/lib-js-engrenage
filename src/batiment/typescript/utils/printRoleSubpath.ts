import type { RoleSubpath } from "#batiment/typescript/types";

/**
 * States whether a role is a package subpath for project maps, unless it is not.
 */
export function printRoleSubpath(
  subpath: RoleSubpath["value"],
): string | undefined {
  if (subpath === false) {
    return;
  }

  return subpath === "root" ? "subpath `root`" : "`subpath`";
}
