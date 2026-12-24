import type { EnvironmentDiscovery } from "#batiment/context/types/EnvironmentDiscovery.ts";
import type { ExpectedWorkspaces } from "#batiment/context/types/ExpectedWorkspaces.ts";
import type { NamespaceDiscovery } from "#batiment/context/types/NamespaceDiscovery.ts";
import type { LanguageRegistry } from "#batiment/languages";
import type { StructureDiagnostic } from "#batiment/report";
import type {
  DiscoveredWorkspace,
  ScopeTree,
  StructureContract,
} from "#batiment/scopes";
import type { Directory, Globs } from "#types";

export interface ContextDiscovery {
  readonly workspaces: readonly DiscoveredWorkspace[];
  /**
   * The top-level namespaces of each scope, by scope directory, then by name.
   */
  readonly namespaces: Readonly<
    Record<Directory, Readonly<Record<string, NamespaceDiscovery>>>
  >;
  readonly environments: EnvironmentDiscovery;
  readonly expected: readonly ExpectedWorkspaces[];
  readonly tree: ScopeTree;
  readonly diagnostics: readonly StructureDiagnostic[];
  readonly ignored: Globs;
  /**
   * The registered languages, as the root facts give them.
   */
  readonly languages: LanguageRegistry;
  /**
   * The contracts of namespaces and domains, as the root facts give them.
   */
  readonly structureContract: StructureContract;
}
