/**
 * Frontmatter keys sync owns in a generated file. Other keys, and keys a preserve
 * comment lists, stay untouched.
 */
export interface GeneratedFrontmatter {
  /**
   * Keys sync owns, each removed when `values` has none.
   */
  keys: readonly string[];
  /**
   * Value each owned key is set to.
   */
  values: Readonly<Record<string, unknown>>;
}
