/**
 * Tells which paths a lasting text, read from other checkouts and later
 * sessions, may cite.
 */
export interface CitationPolicy {
  /**
   * Those of `paths`, relative to the project root, a lasting text may
   * not cite, as given.
   */
  findUncitablePaths(paths: readonly string[]): Promise<readonly string[]>;
  /**
   * Each citation of the Markdown `text` naming such a path, as its code
   * span reads, once.
   */
  findUncitableCitations(text: string): Promise<readonly string[]>;
}
