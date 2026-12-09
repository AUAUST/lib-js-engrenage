/**
 * A debt marker: its file relative to the project root, the one-based line and
 * column of the comment holding it, and its statement.
 */
export interface DebtMarker {
  file: string;
  line: number;
  column: number;
  statement: string;
}
