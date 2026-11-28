import type { TSESTree } from "@typescript-eslint/types";
import type { Symbol } from "typescript";

/**
 * A symbol a module exports and declares itself: its exported name, its local
 * symbol, the range of the name its export declares and the module's top-level
 * statements declaring it.
 */
export interface ModuleExport {
  readonly name: string;
  readonly symbol: Symbol;
  readonly start: number;
  readonly end: number;
  readonly statements: readonly TSESTree.ProgramStatement[];
}
