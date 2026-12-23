import type { Linter } from "eslint";

/**
 * A pack of a plugin, with its type-checked one.
 */
export interface LintPack {
  readonly rules: Linter.RulesRecord;
  /**
   * The rules needing type information.
   */
  readonly typeChecked: Linter.RulesRecord;
}
