/**
 * A comment of a project file: its file relative to the project root, the
 * one-based line and column its opening delimiter starts at, and its text
 * between its delimiters.
 */
export interface SourceComment {
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly text: string;
}
