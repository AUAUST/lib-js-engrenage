import type { TSESTree } from "@typescript-eslint/types";

import { assemble } from "@auaust/toolkit/array";

import { readOverload } from "#tools/eslint/defaults/utils/readOverload.ts";

/**
 * The overload signatures of `program`'s top-level statements, by overload key,
 * implementations left out.
 */
export function listOverloadSignatures(
  program: TSESTree.Program,
): Map<string, TSESTree.ProgramStatement[]> {
  const groups = new Map<string, TSESTree.ProgramStatement[]>();

  for (const statement of program.body) {
    const overload = readOverload(statement);

    if (overload === undefined || overload.implementation) {
      continue;
    }

    groups.set(overload.key, assemble(groups.get(overload.key), [statement]));
  }

  return groups;
}
