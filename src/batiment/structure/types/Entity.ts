import type { EffectCeilings } from "#batiment/effects";
import type { ResolvedRoleContract, RoleLocation } from "#batiment/roles";
import type { LineageMember } from "#batiment/structure/types/LineageMember.ts";
import type { StructureKind } from "#batiment/structure/types/StructureKind.ts";
import type { Directory } from "#types";

/**
 * Where a file sits in the project, `undefined` fields marking what it
 * lies outside of.
 */
export interface Entity {
  /**
   * The key of the scope holding the file.
   */
  readonly scope: string;
  /**
   * Its top-level namespace ID, or `dist` in the build output.
   */
  readonly namespace: string | undefined;
  /**
   * The directory of its nearest structure node.
   */
  readonly path: Directory;
  /**
   * The kind of its nearest structure node.
   */
  readonly kind: StructureKind | undefined;
  readonly group: boolean;
  readonly lineage: readonly LineageMember[];
  readonly location: RoleLocation;
  /**
   * Its nearest domain.
   */
  readonly domain: string | undefined;
  /**
   * The public specifiers of its nearest domain.
   */
  readonly surface: readonly string[];
  /**
   * The roles its nearest domain collects.
   */
  readonly collects: readonly string[];
  /**
   * The roles its enclosing domains make public in their subtree.
   */
  readonly publicRoles: readonly string[];
  /**
   * Its role, none for a test file.
   */
  readonly role: string | undefined;
  readonly fileRole: string | undefined;
  readonly contract: ResolvedRoleContract | undefined;
  readonly effects: EffectCeilings | undefined;
  readonly public: boolean;
  /**
   * Its test variant, in a namespace holding tests.
   */
  readonly variant: string | undefined;
  /**
   * The ID of the registered environment its placements give it.
   */
  readonly environment: string | undefined;
}
