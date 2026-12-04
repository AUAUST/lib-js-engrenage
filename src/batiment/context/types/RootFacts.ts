import type { ExtraWorkspaces } from "#batiment/context/types/ExtraWorkspaces.ts";
import type { ScopeRegistry } from "#batiment/context/types/ScopeRegistry.ts";
import type { WorkspaceExpectation } from "#batiment/context/types/WorkspaceExpectation.ts";
import type { Globs } from "#types/Globs.ts";

export interface RootFacts extends ScopeRegistry {
  readonly ignored: Globs;
  readonly workspaces: readonly WorkspaceExpectation[];
  readonly extraWorkspaces: ExtraWorkspaces;
}
