import type {
  NamespaceDirectory,
  NamespaceStructure,
} from "#batiment/structure/types";

export function listNamespaceDirectories({
  dirs,
  root,
}: Pick<NamespaceStructure, "dirs" | "root">): readonly NamespaceDirectory[] {
  const nodes = root.children.filter(({ kind }) => kind === "directory");

  return nodes.length === 0
    ? dirs.map((directory) => {
        return { directory, node: root };
      })
    : nodes.map((node) => {
        return { directory: node.path, node };
      });
}
