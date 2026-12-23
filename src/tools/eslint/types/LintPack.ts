import type { Rules } from "#tools/eslint/types/Rules.ts";

/**
 * A pack of a plugin, with its type-checked one.
 */
export interface LintPack {
  readonly rules: Rules;
  /**
   * The rules needing type information.
   */
  readonly typeChecked: Rules;
}
