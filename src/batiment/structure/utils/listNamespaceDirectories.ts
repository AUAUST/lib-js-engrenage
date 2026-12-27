import { filter, map } from "@auaust/toolkit/array";

import type {
  NamespaceDirectory,
  NamespaceStructure,
} from "#batiment/structure/types";

export function listNamespaceDirectories({
  dirs,
  root,
}: Pick<NamespaceStructure, "dirs" | "root">): readonly NamespaceDirectory[] {
  const nodes = filter(root.children, ({ kind }) => kind === "directory");

  return nodes.length === 0
    ? map(dirs, (directory) => {
        return { directory, node: root };
      })
    : map(nodes, (node) => {
        return { directory: node.path, node };
      });
}
