import { getOwn } from "@auaust/toolkit/object";

import type { ResolvedRoles } from "#batiment/roles";
import type { NamespaceStructure } from "#batiment/structure/types";
import type { Directory } from "#types";

/**
 * The roles classifying the files of a directory the walk of a namespace met,
 * failing on a directory it never met.
 */
export function getDirectoryRoles(
  namespace: Pick<NamespaceStructure, "name" | "rolesIn">,
  path: Directory,
): ResolvedRoles {
  const roles = getOwn(namespace.rolesIn, path);

  if (roles === undefined) {
    throw new Error(
      `The walk of the ${namespace.name} namespace resolved no roles for ${path}`,
    );
  }

  return roles;
}
