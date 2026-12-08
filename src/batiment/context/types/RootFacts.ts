import type { ExtraWorkspaces } from "#batiment/context/types/ExtraWorkspaces.ts";
import type { ScopeRegistry } from "#batiment/context/types/ScopeRegistry.ts";
import type { WorkspaceExpectation } from "#batiment/context/types/WorkspaceExpectation.ts";
import type { LanguageRegistry } from "#batiment/languages";
import type { Globs } from "#types";

export interface RootFacts extends ScopeRegistry {
  readonly ignored: Globs;
  readonly workspaces: readonly WorkspaceExpectation[];
  readonly extraWorkspaces: ExtraWorkspaces;
  /**
   * The languages the host registers, every scope's environments selecting
   * among them.
   */
  readonly languages: LanguageRegistry;
}
