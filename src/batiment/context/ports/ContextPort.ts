import type {
  MatchedWorkspace,
  RootFacts,
  ScopeDeclarations,
  ScopeRegistry,
} from "#batiment/context/types";
import type { Directory } from "#types";

/**
 * The facts a host answers about a project's root and scopes, which discovery
 * and each scope's walk read.
 */
export interface ContextPort {
  /**
   * The root's registries, environment placements, workspace expectations and
   * language registry, answerable before discovery.
   */
  root(): Promise<RootFacts>;
  /**
   * The registry of `workspace`, asked by discovery once it has found and matched
   * it, so the answer reads no discovery output.
   */
  registry(workspace: MatchedWorkspace): Promise<ScopeRegistry>;
  /**
   * The declarations of the scope at `dir`, `.` for the root, asked after
   * discovery since they follow the environments it finds active; the root's
   * lists its active structure environments.
   */
  scope(dir: Directory): Promise<ScopeDeclarations>;
}
