import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import type { NamespaceDirectory } from "#batiment/structure/types/NamespaceDirectory.ts";
import type { NamespaceStructure } from "#batiment/structure/types/NamespaceStructure.ts";

export function getRootDirectory(
  structure: Pick<NamespaceStructure, "dirs" | "root">,
): NamespaceDirectory | undefined {
  const [directory] = structure.dirs;

  return listNamespaceDirectories(structure).find((each) => {
    return each.directory === directory;
  });
}
