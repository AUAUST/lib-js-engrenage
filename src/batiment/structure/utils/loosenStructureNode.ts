import { defined, freeze } from "@auaust/toolkit/object";

import type { StructureKind, StructureNode } from "#batiment/structure/types";

export function loosenStructureNode(
  node: StructureNode,
  unclassified: StructureKind,
): StructureNode {
  const children = node.children.map((child) => {
    return loosenStructureNode(child, unclassified);
  });

  if (node.kind !== "unclassified") {
    return freeze({ ...node, children });
  }

  return freeze(
    defined({
      path: node.path,
      name: node.name,
      kind: unclassified,
      source: node.source,
      layer: node.layer,
      children,
    }),
  );
}
