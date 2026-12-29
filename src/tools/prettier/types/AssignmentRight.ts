import type { Doc } from "prettier";

import type { AstNode } from "#tools/prettier/types/AstNode.ts";

/**
 * The right side of an assignment, printed as `doc`; `members` is that of a union
 * alone, printed as if on its own lines.
 */
export interface AssignmentRight {
  readonly node: AstNode;
  readonly doc: Doc;
  readonly members: Doc | undefined;
}
