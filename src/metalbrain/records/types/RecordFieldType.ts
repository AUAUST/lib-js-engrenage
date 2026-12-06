/**
 * What a record field holds, non-empty: `text`, required prose; `line`, one
 * line; `sites`, canonical sites; `detail`, prose or a list counted against
 * `detailLimit`; `statements`, a list of one-line statements, such as facts or
 * leads, of at most `statementWordCap` words each, outside the entry's word cap.
 */
export type RecordFieldType =
  | "text"
  | "line"
  | "sites"
  | "detail"
  | "statements";
