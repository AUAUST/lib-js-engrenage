import { entries, freeze, getOwn, keys } from "@auaust/toolkit/object";

import type { StructureDiagnostic } from "#batiment/report";
import type { StaticLayout } from "#batiment/structure/ports";
import type { StructureNode } from "#batiment/structure/types";

/**
 * Lists the root directories of the top-level namespace `id` its static layout
 * names no entry for, then the required entries it lacks.
 */
export function listLayoutDiagnostics(
  id: string,
  layout: StaticLayout,
  children: readonly StructureNode[],
): readonly StructureDiagnostic[] {
  const present = new Set(children.map((child) => child.name));

  const unlisted = children
    .filter((child) => getOwn(layout.entries, child.name) === undefined)
    .map((child) => {
      return freeze({
        severity: "error" as const,
        code: "unlisted-layout-entry" as const,
        message: `${child.path} is no entry of the ${layout.name} layout of ${id}: ${keys(layout.entries).join(", ")}`,
        blocking: true as const,
        namespace: id,
        files: freeze([]),
      });
    });

  const missing = entries(layout.entries)
    .filter(([entry, { required }]) => {
      return required === true && !present.has(entry);
    })
    .map(([entry]) => {
      return freeze({
        severity: "error" as const,
        code: "missing-layout-entry" as const,
        message: `${id} lacks ${entry}, a required entry of its ${layout.name} layout`,
        blocking: true as const,
        namespace: id,
        files: freeze([]),
      });
    });

  return freeze([...unlisted, ...missing]);
}
