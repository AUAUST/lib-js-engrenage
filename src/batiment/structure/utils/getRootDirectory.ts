import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import type {
  NamespaceDirectory,
  NamespaceStructure,
} from "#batiment/structure/types";

export function getRootDirectory(
  structure: Pick<NamespaceStructure, "dirs" | "root">,
): NamespaceDirectory | undefined {
  const [directory] = structure.dirs;

  return listNamespaceDirectories(structure).find((each) => {
    return each.directory === directory;
  });
}
