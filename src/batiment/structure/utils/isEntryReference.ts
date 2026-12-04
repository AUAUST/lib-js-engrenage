import { entryRoleName } from "#batiment/roles/constants.ts";
import type { ImportEdge } from "#batiment/structure/types/ImportEdge.ts";

export function isEntryReference(
  { importer, target, resolved }: ImportEdge,
  entries: readonly string[],
): boolean {
  return (
    resolved?.kind === "alias" &&
    importer?.namespace !== undefined &&
    entries.includes(importer.namespace) &&
    importer.role !== entryRoleName &&
    target !== undefined &&
    target.kind !== "role" &&
    target.role === entryRoleName &&
    target.public &&
    importer.domain !== target.domain
  );
}
