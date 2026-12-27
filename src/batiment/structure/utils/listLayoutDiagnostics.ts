import { filter, join, map } from "@auaust/toolkit/array";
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
  const present = new Set(map(children, (child) => child.name));

  const unlisted = map(
    filter(children, (child) => {
      return getOwn(layout.entries, child.name) === undefined;
    }),
    (child) => {
      return freeze({
        severity: "error" as const,
        code: "unlisted-layout-entry" as const,
        message: `${child.path} is no entry of the ${layout.name} layout of ${id}: ${join(keys(layout.entries), ", ")}`,
        blocking: true as const,
        namespace: id,
        files: freeze([]),
      });
    },
  );

  const missing = map(
    filter(entries(layout.entries), ([entry, { required }]) => {
      return required === true && !present.has(entry);
    }),
    ([entry]) => {
      return freeze({
        severity: "error" as const,
        code: "missing-layout-entry" as const,
        message: `${id} lacks ${entry}, a required entry of its ${layout.name} layout`,
        blocking: true as const,
        namespace: id,
        files: freeze([]),
      });
    },
  );

  return freeze([...unlisted, ...missing]);
}
