import { flatMap } from "@auaust/toolkit/array";

import type { loadStructure } from "#tests/helpers/loadStructure.ts";

type StructureNode = NonNullable<
  Awaited<ReturnType<typeof loadStructure>>["src"]
>["root"];

export function flattenStructure(node: StructureNode): StructureNode[] {
  return [node, ...flatMap(node.children, flattenStructure)];
}
