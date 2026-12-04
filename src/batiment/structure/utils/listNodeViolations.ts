import { map } from "@auaust/toolkit/iterable";

import { renderCardinalityViolation } from "#batiment/structure/utils/renderCardinalityViolation.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";

export function listNodeViolations(node: StructureNode): string[] {
  return [...(map(node.cardinality, renderCardinalityViolation) ?? [])];
}
