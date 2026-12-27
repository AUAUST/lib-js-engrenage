import type { ScopeReferences } from "#tools/eslint/types/ScopeReferences.ts";

/**
 * The files a pack's rule runs on.
 *
 * @experimental
 */
export interface RuleFiles {
  /**
   * Scopes of the files the rule lints; by default code files, or for a type-aware
   * rule those linted with types.
   */
  readonly files?: ScopeReferences | undefined;
  /**
   * Scopes of the files excluded from `files`.
   */
  readonly ignores?: ScopeReferences | undefined;
}
