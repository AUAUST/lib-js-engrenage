import type {
  ResolvedRoleContract,
  ResolvedRoles,
  RoleLocation,
} from "#batiment/roles";
import type { StructureNode, StructureParent } from "#batiment/structure";
import type { Directory } from "#types";

/**
 * Resolves the roles of a namespace's scopes and the role of each directory and
 * file a walk meets, resolving each scope list's roles once.
 */
export interface StructureRoleResolver {
  /**
   * The roles resolved for `scopes`.
   */
  rolesFor(scopes: readonly string[]): ResolvedRoles;
  /**
   * The role `directory` takes under `parent`, `undefined` when none.
   */
  roleOf(directory: string, parent: StructureParent): string | undefined;
  /**
   * The purpose, debt and effects of `role` under `scopes`, those it sets.
   */
  metadataOf(
    role: string,
    scopes: readonly string[],
  ): {
    [Field in "purpose" | "debt" | "effects"]?: NonNullable<
      ResolvedRoleContract[Field]
    >;
  };
  /**
   * The file names the roles of `owner` give at `location`.
   */
  resolveFileNames(
    owner: string,
    scopes: readonly string[],
    location: RoleLocation,
  ): Pick<StructureNode, "fileNames">;
  /**
   * The cardinality of `role`'s files at `path`.
   */
  roleCardinality(
    path: Directory,
    role: string,
    options: {
      scopes: readonly string[];
      structured: boolean;
      fileNames?: StructureNode["fileNames"];
    },
  ): Promise<Pick<StructureNode, "cardinality">>;
}
