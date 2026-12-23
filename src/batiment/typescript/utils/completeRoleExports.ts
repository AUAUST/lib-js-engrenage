import { isString } from "@auaust/toolkit";
import { freeze } from "@auaust/toolkit/object";

import type { FieldOwner } from "#batiment/languages";
import type {
  ResolvedRoleExports,
  RoleExports,
} from "#batiment/typescript/types";

function resolveStyles(
  exports: RoleExports["input"],
  typeOnly: boolean,
): ResolvedRoleExports {
  if (exports === "default") {
    return { values: "default", types: "none" };
  }

  if (isString(exports)) {
    return { values: typeOnly ? "none" : exports, types: exports };
  }

  return {
    values: exports?.values ?? (typeOnly ? "none" : undefined),
    types: exports?.types,
  };
}

/**
 * Resolves the export styles of a role, a type-only one exporting no value.
 *
 * @throws {Error} When a type-only role exports values.
 */
export function completeRoleExports(
  exports: RoleExports["input"],
  { name, options: { typeOnly } }: FieldOwner,
): ResolvedRoleExports {
  const styles = resolveStyles(exports, typeOnly);

  if (typeOnly && styles.values !== "none") {
    throw new Error(
      `The type-only role ${name} exports values as "${styles.values}": a type-only role takes \`exports.values\` "none" or leaves it unset`,
    );
  }

  return freeze(styles);
}
