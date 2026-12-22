/**
 * A comment of a text: the one-based line and column its opening delimiter starts
 * at, and its text between its delimiters.
 */
export interface CodeComment {
  readonly line: number;
  readonly column: number;
  readonly text: string;
}
