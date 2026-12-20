export interface BrokenCitation {
  readonly line: number;
  /**
   * The citing text, shortened around the citation.
   */
  readonly citation: string;
  /**
   * The target the citation misses.
   */
  readonly problem: string;
}
