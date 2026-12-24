/**
 * Tells which paths a lasting text, read from other checkouts and later
 * sessions, may cite.
 */
export interface CitationPolicy {
  /**
   * Where the host lists the paths every checkout holds, as messages say it.
   */
  readonly lastingOption: string;
  /**
   * Those of `paths`, relative to the project root, a lasting text may
   * not cite, as given.
   */
  findUncitablePaths(paths: readonly string[]): Promise<readonly string[]>;
  /**
   * Each citation of the Markdown `text` naming a path known to be missing for
   * other readers, as its code span reads, once; a span naming nothing known,
   * such as a slash command or a path outside the project, is citable.
   */
  findUncitableCitations(text: string): Promise<readonly string[]>;
  /**
   * Whether every checkout is expected to hold `path`, so that a lasting text
   * may cite it while this one lacks it.
   */
  isLasting(path: string): Promise<boolean>;
}
