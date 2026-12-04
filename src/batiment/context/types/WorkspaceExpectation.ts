import type { OptionSource } from "#batiment/report";
import type { Glob } from "#types/Glob.ts";

export interface WorkspaceExpectation {
  readonly glob: Glob;
  readonly purpose?: { readonly value: string; readonly config: OptionSource };
  readonly debt?: { readonly value: string; readonly config: OptionSource };
}
