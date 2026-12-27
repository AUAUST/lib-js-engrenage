import { filter, flatMap } from "@auaust/toolkit/array";

import type { StructureNode } from "#batiment/structure";

export function collectRoleNodes(node: StructureNode): StructureNode[] {
  return flatMap(
    filter(node.children, (child) => {
      return child.kind === "role";
    }),
    (child) => {
      return [child, ...collectRoleNodes(child)];
    },
  );
}
