import type { ImportCategory } from "#batiment/structure/types";

export function getNamespaceCategory(
  namespace: string,
  entries: readonly string[],
): ImportCategory {
  return entries.includes(namespace) ? "internal-aliases" : namespace;
}
