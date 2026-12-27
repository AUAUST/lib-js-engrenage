import { includes } from "@auaust/toolkit/array";

import type { ImportCategory } from "#batiment/structure/types";

export function getNamespaceCategory(
  namespace: string,
  entries: readonly string[],
): ImportCategory {
  return includes(entries, namespace) ? "internal-aliases" : namespace;
}
