import type {
  NamespaceStructure,
  StructureNode,
} from "#batiment/structure/types";

export function isViolatingNode(
  node: StructureNode,
  strictness: NamespaceStructure["strictness"],
): boolean {
  return (
    (strictness === "strict" && node.kind === "unclassified") ||
    node.cardinality !== undefined
  );
}
