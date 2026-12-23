import type { ResolvedRoles, RoleContract } from "#batiment/roles";
import type { NamespaceStructure } from "#batiment/structure";
import type { Directory, Globs } from "#types";

/**
 * A top-level namespace of any scope, with what its project map renders.
 */
export interface MappedNamespace {
  /**
   * The namespace ID: its name, prefixed by its scope outside the root.
   */
  readonly id: string;
  readonly structure: NamespaceStructure;
  /**
   * Globs, from the project root, of its files.
   */
  readonly paths: Globs;
  readonly roles: ResolvedRoles | undefined;
  /**
   * The role contract of its own scope.
   */
  readonly contract: RoleContract;
  readonly directoryRoles: ReadonlyMap<Directory, ResolvedRoles>;
}
