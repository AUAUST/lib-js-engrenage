import { join, map } from "@auaust/toolkit/array";

import type { RoleReexport } from "#batiment/typescript/types";

/**
 * States how the root entry re-exports a role's barrel for project maps,
 * unless it does not.
 */
export function printRoleReexport(
  modes: RoleReexport["value"],
): string | undefined {
  return modes === undefined
    ? undefined
    : `reexport ${join(
        map(modes, (mode) => `\`${mode}\``),
        "/",
      )}`;
}
