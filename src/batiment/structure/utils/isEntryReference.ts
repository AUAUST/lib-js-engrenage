import { includes } from "@auaust/toolkit/array";

import { entryRoleName } from "#batiment/roles/constants";
import type { ImportEdge } from "#batiment/structure/types";

export function isEntryReference(
  { importer, target, resolved }: ImportEdge,
  entries: readonly string[],
): boolean {
  return (
    resolved?.kind === "alias" &&
    importer?.namespace !== undefined &&
    includes(entries, importer.namespace) &&
    importer.role !== entryRoleName &&
    target !== undefined &&
    target.kind !== "role" &&
    target.role === entryRoleName &&
    target.public &&
    (importer.namespace !== target.namespace ||
      importer.domain !== target.domain)
  );
}
