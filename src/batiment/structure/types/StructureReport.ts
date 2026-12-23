import type { StructureDiagnostic } from "#batiment/report";
import type { ImportCycle } from "#batiment/structure/types/ImportCycle.ts";
import type { ResolvedStructure } from "#batiment/structure/types/ResolvedStructure.ts";

/**
 * The structure check's result: the facts it read, the resolved structure of
 * every scope by namespace ID and the runtime import cycles, and the diagnostics
 * it found in them.
 *
 * @experimental
 */
export interface StructureReport {
  readonly facts: {
    readonly structure: ResolvedStructure;
    readonly cycles: readonly ImportCycle[];
  };
  readonly diagnostics: readonly StructureDiagnostic[];
}
