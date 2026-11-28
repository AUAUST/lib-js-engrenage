/**
 * What a record field holds, non-empty: `text`, required prose; `line`, one
 * line; `sites`, `<path>:<line>` sites of existing files; `detail`, prose or a
 * list counted against `detailLimit`.
 */
export type RecordFieldType = "text" | "line" | "sites" | "detail";
