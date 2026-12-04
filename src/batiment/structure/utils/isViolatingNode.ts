import type { NamespaceStructure } from "#batiment/structure/types/NamespaceStructure.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";

export function isViolatingNode(
  node: StructureNode,
  strictness: NamespaceStructure["strictness"],
): boolean {
  return (
    (strictness === "strict" && node.kind === "unclassified") ||
    node.cardinality !== undefined
  );
}
