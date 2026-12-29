import type { TSESTree } from "@typescript-eslint/types";

import type { MemberKind } from "#tools/eslint/defaults/types/MemberKind.ts";

/**
 * A member a module declares at its top level, `node` being its name, or its
 * declaration when it has none.
 */
export interface ModuleMember {
  readonly kind: MemberKind;
  readonly name: string;
  readonly exported: boolean;
  readonly node: TSESTree.Node;
}
