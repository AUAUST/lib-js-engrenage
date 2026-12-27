import { filter, map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import type { StructureNode } from "#batiment/structure";
import type { Directory } from "#types";

/**
 * The tree of `node` whose nodes no longer collect the roles `dropped`
 * holds for their path.
 */
export function dropCollects(
  node: StructureNode,
  dropped: ReadonlyMap<Directory, ReadonlySet<string>>,
): StructureNode {
  const roles = dropped.get(node.path);

  return freeze({
    ...node,
    ...(roles === undefined || node.collects === undefined
      ? {}
      : { collects: filter(node.collects, (role) => !roles.has(role)) }),
    children: map(node.children, (child) => dropCollects(child, dropped)),
  });
}
