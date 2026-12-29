import { isScalar, type Document, type YAMLMap } from "yaml";

import { findIndex } from "@auaust/toolkit/array";

/**
 * Inserts `key` in `map` before its key `before`, or last without one, `spaced`
 * by a blank line above.
 */
export function insertPairBefore(
  document: Document,
  map: YAMLMap,
  before: string,
  { key, value, spaced }: { key: string; value: unknown; spaced: boolean },
): void {
  const pair = document.createPair(key, value);

  if (isScalar(pair.key)) {
    pair.key.spaceBefore = spaced;
  }

  const index = findIndex(map.items, (item) => {
    return isScalar(item.key) && item.key.value === before;
  });

  map.items.splice(index === -1 ? map.items.length : index, 0, pair);
}
