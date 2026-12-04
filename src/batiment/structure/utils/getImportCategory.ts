import { getNamespaceCategory } from "#batiment/structure/utils/getNamespaceCategory.ts";
import { isEntryReference } from "#batiment/structure/utils/isEntryReference.ts";
import type { ImportCategory } from "#batiment/structure/types/ImportCategory.ts";
import type { ImportEdge } from "#batiment/structure/types/ImportEdge.ts";

export function getImportCategory(
  edge: ImportEdge,
  entries: readonly string[],
): ImportCategory | undefined {
  const { resolved, target } = edge;

  if (isEntryReference(edge, entries) || resolved?.kind === "self") {
    return "public-entries";
  }

  const namespace = target?.namespace;

  switch (namespace) {
    case "dist": {
      return "dist-artefacts";
    }

    case undefined: {
      return;
    }

    default: {
      return getNamespaceCategory(namespace, entries);
    }
  }
}
