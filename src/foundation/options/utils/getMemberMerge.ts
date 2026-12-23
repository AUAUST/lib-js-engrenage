import { getOwn } from "@auaust/toolkit/object";

import { replaced } from "#foundation/options/constants";
import type { LayerMerge } from "#foundation/options/types";

/**
 * How the layers of the member `key` combine, under an option combining by
 * `merge`; `undefined` when `merge` combines no members.
 */
export function getMemberMerge(
  merge: LayerMerge,
  key: string,
): LayerMerge | undefined {
  switch (merge.kind) {
    case "object": {
      return getOwn(merge.entries, key) ?? replaced;
    }
    case "record": {
      return merge.value;
    }
    case "tree": {
      return merge;
    }
    case "reference": {
      return getMemberMerge(merge.target(), key);
    }
    case "list":
    case "replace":
  }
}
