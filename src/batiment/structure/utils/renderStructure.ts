import { renderDenseEntry } from "@auaust/extendo/reports";
import { assemble, flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { createStructureTree } from "#batiment/structure/utils/createStructureTree.ts";
import { renderStructureDiagnostic } from "#batiment/structure/utils/renderStructureDiagnostic.ts";
import type { Alias, ResolvedStructure } from "#batiment/structure/types";

export function renderStructure(
  structure: ResolvedStructure,
  aliases: readonly Alias[],
): string[] {
  return flatMap(values(structure), (namespace, index) => {
    return namespace === undefined
      ? []
      : assemble(
          index !== 0 && [""],
          renderDenseEntry(
            createStructureTree({
              namespace,
              aliases,
              detailed: true,
            }),
          ),
          namespace.diagnostics
            .filter(({ code }) => code === "unreached")
            .map(renderStructureDiagnostic),
        );
  });
}
