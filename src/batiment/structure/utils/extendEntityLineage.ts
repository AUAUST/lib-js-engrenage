import { freeze } from "@auaust/toolkit/object";

import type { LineageMember } from "#batiment/structure/types/LineageMember.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";
import type { Directory } from "#types/Directory.ts";

export function extendEntityLineage(
  lineage: readonly LineageMember[],
  node: StructureNode,
  path: Directory,
): readonly LineageMember[] {
  if (node.kind !== "namespace" && node.kind !== "domain") {
    return lineage;
  }

  const member: LineageMember = freeze({
    path,
    kind: node.kind,
    layer: node.layer,
    layers: node.layers,
    isolated: node.relation === "isolated",
  });

  return freeze([...lineage, member]);
}
