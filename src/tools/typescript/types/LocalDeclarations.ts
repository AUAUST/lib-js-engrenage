import type { Statement } from "typescript";

import type { LocalDeclaration } from "#tools/typescript/types/LocalDeclaration.ts";

/**
 * The declarations of a module's top level, by name and by statement.
 */
export interface LocalDeclarations {
  readonly byName: ReadonlyMap<string, readonly LocalDeclaration[]>;
  readonly byStatement: ReadonlyMap<Statement, readonly LocalDeclaration[]>;
}
