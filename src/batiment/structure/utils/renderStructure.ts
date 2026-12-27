import { renderDenseEntry } from "@auaust/extendo/reports";
import { assemble, filter, flatMap, map } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { createStructureTree } from "#batiment/structure/utils/createStructureTree.ts";
import { renderStructureDiagnostic } from "#batiment/structure/utils/renderStructureDiagnostic.ts";
import type { Alias, ResolvedStructure } from "#batiment/structure/types";

/**
 * Renders the tree of each top-level namespace of `structure`, by namespace ID.
 */
export function renderStructure(
  structure: ResolvedStructure,
  aliases: readonly Alias[],
): string[] {
  return flatMap(entries(structure), ([id, namespace], index) => {
    return namespace === undefined
      ? []
      : assemble(
          index !== 0 && [""],
          renderDenseEntry(
            createStructureTree({
              id,
              namespace,
              aliases,
              detailed: true,
            }),
          ),
          map(
            filter(namespace.diagnostics, ({ code }) => {
              return code === "unreached";
            }),
            renderStructureDiagnostic,
          ),
        );
  });
}
