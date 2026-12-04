import type { NamespaceKind } from "#batiment/scopes";

export function isAliasedNamespaceKind({
  level,
  structure,
}: NamespaceKind): boolean {
  return level === "enforced" && structure !== undefined;
}
