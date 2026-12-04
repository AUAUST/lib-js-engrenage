import { posix } from "node:path";

import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import type {
  NamespaceStructure,
  StructureNode,
} from "#batiment/structure/index.ts";
import type { Directory } from "#types/Directory.ts";

export function locateDomain(
  { dirs }: NamespaceStructure,
  node: StructureNode,
): Directory {
  const directory = dirs.find((candidate) => isBelow(candidate, node.path));

  return directory === undefined || directory === node.path
    ? ""
    : posix.relative(directory, node.path);
}
