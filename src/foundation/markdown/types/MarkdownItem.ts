/**
 * Source range of one item of a list or one body row of a table, with the items
 * of the lists nested in it.
 */
export interface MarkdownItem {
  readonly start: number;
  readonly end: number;
  readonly items: readonly MarkdownItem[];
}
