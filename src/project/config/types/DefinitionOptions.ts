import type { GlobalScope } from "#project/config/types/GlobalScope.ts";

/**
 * How a `define.values` global is declared and where it applies.
 */
export interface DefinitionOptions {
  /**
   * Whether its declaration takes a readonly literal type instead of
   * a widened one.
   */
  exact?: boolean;
  /**
   * Type its declaration takes in place of the inferred one.
   */
  type?: string;
  /**
   * Limits it to test or build tools; `all` by default.
   */
  scope?: GlobalScope;
  /**
   * Doc of its declaration.
   */
  description?: string;
}
