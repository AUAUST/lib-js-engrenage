import { posix } from "node:path";

import { find } from "@auaust/toolkit/array";

import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import type { NamespaceStructure, StructureNode } from "#batiment/structure";
import type { Directory } from "#types";

export function locateDomain(
  { dirs }: NamespaceStructure,
  node: StructureNode,
): Directory {
  const directory = find(dirs, (candidate) => isBelow(candidate, node.path));

  return directory === undefined || directory === node.path
    ? ""
    : posix.relative(directory, node.path);
}
