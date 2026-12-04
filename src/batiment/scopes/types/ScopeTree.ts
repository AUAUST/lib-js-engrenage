import type { StructureDiagnostic } from "#batiment/report";
import type { Scope } from "#batiment/scopes/types/Scope.ts";

export interface ScopeTree {
  readonly scopes: Readonly<Record<string, Scope>>;
  readonly diagnostics: readonly StructureDiagnostic[];
}
