import type { NamespaceRelation } from "#batiment/scopes/types/NamespaceRelation.ts";
import type { Directories } from "#types/Directories.ts";

/**
 * A top-level namespace's grant into another of its scope.
 */
export interface NamespaceGrant {
  readonly relation: NamespaceRelation;
  /**
   * The only directories of the target the grant reaches, relative to the project
   * root; unset, it reaches every one.
   */
  readonly dirs?: Directories;
}
