import type { StructureNode } from "#batiment/structure/types";

const directoryPath = ".";

/**
 * The address naming `path`, relative to the directory `node`, in aliases,
 * identities, config keys and export subpaths: prefixed with its name
 * when qualified.
 */
export function qualifyPath(
  node: Pick<StructureNode, "name" | "qualified">,
  path: string,
): string {
  if (node.qualified !== true) {
    return path;
  }

  return path === directoryPath ? node.name : `${node.name}/${path}`;
}
