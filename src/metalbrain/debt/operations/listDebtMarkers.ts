import { filterMap } from "@auaust/toolkit/array";

import { readDebtStatement } from "#metalbrain/debt/utils/readDebtStatement.ts";
import type { CommentLister } from "#metalbrain/debt/ports";
import type { DebtMarker } from "#metalbrain/debt/types";

function compareMarkers(a: DebtMarker, b: DebtMarker): number {
  if (a.file === b.file) {
    return a.line - b.line || a.column - b.column;
  }

  return a.file < b.file ? -1 : 1;
}

/**
 * The debt markers opening the comments `listComments` reads, sorted by file,
 * then line and column.
 */
export async function listDebtMarkers(
  listComments: CommentLister,
): Promise<DebtMarker[]> {
  const comments = await listComments();

  const markers = filterMap(comments, ({ file, line, column, text }) => {
    const statement = readDebtStatement(text);

    return statement === undefined
      ? undefined
      : {
          file,
          line,
          column,
          statement,
        };
  });

  return markers.toSorted(compareMarkers);
}
