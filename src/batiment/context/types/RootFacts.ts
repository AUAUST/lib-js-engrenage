import type { ExtraWorkspaces } from "#batiment/context/types/ExtraWorkspaces.ts";
import type { ScopeRegistry } from "#batiment/context/types/ScopeRegistry.ts";
import type { WorkspaceExpectation } from "#batiment/context/types/WorkspaceExpectation.ts";
import type { LanguageRegistry } from "#batiment/languages";
import type { StructureContract } from "#batiment/scopes";
import type { Globs } from "#types";

export interface RootFacts extends ScopeRegistry {
  /**
   * What discovery and the walks leave out, the directories installed
   * dependencies lie in included.
   */
  readonly ignored: Globs;
  readonly workspaces: readonly WorkspaceExpectation[];
  readonly extraWorkspaces: ExtraWorkspaces;
  /**
   * The languages the host registers, every scope's environments selecting
   * among them.
   */
  readonly languages: LanguageRegistry;
  /**
   * What every scope's namespaces and domains may set.
   */
  readonly structureContract: StructureContract;
}
