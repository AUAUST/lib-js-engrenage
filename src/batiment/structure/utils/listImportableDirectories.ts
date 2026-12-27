import { filter, find, map } from "@auaust/toolkit/array";

import { checkPeerOrder } from "#batiment/structure/utils/checkPeerOrder.ts";
import { listDirectoryLineages } from "#batiment/structure/utils/listDirectoryLineages.ts";
import type { NamespaceStructure } from "#batiment/structure/types";
import type { Directory } from "#types";

/**
 * The directories `directory` may import: itself, those in lower layers of the
 * namespace's root, and its peers unless the root isolates them.
 *
 * @throws When `directory` is none of the namespace's directories.
 */
export function listImportableDirectories(
  structure: Pick<NamespaceStructure, "name" | "dirs" | "root">,
  directory: Directory,
): readonly Directory[] {
  const lineages = listDirectoryLineages(structure);

  const own = find(lineages, (each) => each.directory === directory);

  if (own === undefined) {
    throw new Error(
      `${directory} is no directory of the ${structure.name} namespace`,
    );
  }

  const [container, from] = own.lineage;

  return map(
    filter(lineages, ({ lineage: [, to] }) => {
      return (
        to === from ||
        (container !== undefined &&
          from !== undefined &&
          to !== undefined &&
          checkPeerOrder(container, from, to) === undefined)
      );
    }),
    (each) => each.directory,
  );
}
