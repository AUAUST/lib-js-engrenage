import type { Statement } from "typescript";

import type { SourceDeclaration } from "#project/docs";

/**
 * A declaration a module's top level makes, with each statement of an
 * overloaded function.
 */
export interface LocalDeclaration {
  readonly kind: SourceDeclaration["kind"];
  readonly names: readonly string[];
  readonly statements: Statement[];
}
