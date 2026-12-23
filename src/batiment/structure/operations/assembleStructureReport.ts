import { flatMap, map } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";
import { values } from "@auaust/toolkit/object";

import {
  listGraphDiagnostics,
  listNamespaces,
  type ScopePackage,
  type ScopeTree,
} from "#batiment/scopes";
import { findImportCycles } from "#batiment/structure/operations/findImportCycles.ts";
import { listAddressCollisions } from "#batiment/structure/utils/listAddressCollisions.ts";
import { renderImportCycle } from "#batiment/structure/utils/renderImportCycle.ts";
import type { ImportReader } from "#batiment/structure/ports";
import type {
  ResolvedStructure,
  StructureReport,
} from "#batiment/structure/types";

/**
 * Assembles the structure report of a project from its resolved facts, calling
 * `readImports` only when no two members of `structure` share an address.
 */
export async function assembleStructureReport({
  structure,
  tree,
  packages,
  readImports,
}: {
  structure: ResolvedStructure;
  tree: ScopeTree;
  packages: readonly ScopePackage[];
  readImports: ImportReader;
}): Promise<StructureReport> {
  const cycles = listAddressCollisions(structure).length > 0
    ? []
    : await findImportCycles(readImports);

  return {
    facts: { structure, cycles },
    diagnostics: [
      ...flatMap(values(structure), (namespace) => {
        return namespace?.diagnostics ?? [];
      }),
      ...map(cycles, (cycle) => {
        return {
          severity: "error" as const,
          code: "import-cycle" as const,
          message: renderImportCycle(cycle),
          files: [...unique(cycle)],
        };
      }),
      ...tree.diagnostics,
      ...listGraphDiagnostics(listNamespaces(tree), packages),
    ],
  };
}
