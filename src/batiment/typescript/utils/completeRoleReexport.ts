import { listReexportModes } from "#batiment/typescript/utils/listReexportModes.ts";
import type { FieldOwner } from "#batiment/languages";
import type { RoleReexport } from "#batiment/typescript/types";

/**
 * Lists the modes a role's barrel is re-exported in, if any.
 *
 * @throws {Error} When the role's barrel never sits at an environment root.
 */
export function completeRoleReexport(
  reexport: RoleReexport["input"],
  { name, options: { index, optIn } }: FieldOwner,
): RoleReexport["value"] {
  if (reexport === undefined) {
    return;
  }

  // @debt a contract cannot see where its directory sits, so a root role never placed at an environment root passes this check
  if (index === false || optIn) {
    throw new Error(
      `The role ${name} sets \`reexport\` without being a global role with \`index\`: only such a role's barrel sits at an environment root, where the root entry re-exports it`,
    );
  }

  return listReexportModes(reexport);
}
