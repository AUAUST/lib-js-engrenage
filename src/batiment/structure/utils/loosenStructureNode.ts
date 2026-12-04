import { freeze } from "@auaust/toolkit/object";

import type { StructureKind } from "#batiment/structure/types/StructureKind.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";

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

  return freeze({
    path: node.path,
    name: node.name,
    kind: unclassified,
    source: node.source,
    ...(node.layer === undefined ? {} : { layer: node.layer }),
    children,
  });
}
