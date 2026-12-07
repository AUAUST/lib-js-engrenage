import { assemble } from "@auaust/toolkit/array";
import { map } from "@auaust/toolkit/iterable";

import { renderCardinalityViolation } from "#batiment/structure/utils/renderCardinalityViolation.ts";
import type { StructureNode } from "#batiment/structure/types";

export function listNodeViolations(node: StructureNode): string[] {
  return assemble(map(node.cardinality, renderCardinalityViolation));
}
