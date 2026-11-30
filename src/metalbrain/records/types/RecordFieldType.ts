/**
 * What a record field holds, non-empty: `text`, required prose; `line`, one line;
 * `sites`, `<path>` or `<path>:<line>` sites of existing files; `detail`, prose
 * or a list counted against `detailLimit`; `facts`, a list of one-line facts of
 * at most `factWordCap` words each, outside the entry's word cap.
 */
export type RecordFieldType = "text" | "line" | "sites" | "detail" | "facts";
