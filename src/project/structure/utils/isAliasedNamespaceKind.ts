import type { NamespaceKind } from "#batiment/scopes/index.ts";

export function isAliasedNamespaceKind({
  level,
  structure,
}: NamespaceKind): boolean {
  return level === "enforced" && structure !== undefined;
}
