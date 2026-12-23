import type { ResolvedRoles } from "#batiment/roles";
import type { Entity } from "#batiment/structure/types/Entity.ts";
import type { NamedFileRole } from "#batiment/structure/types/NamedFileRole.ts";
import type { Directory } from "#types";

export interface LocatedEntity {
  readonly entity: Entity;
  readonly roles: ResolvedRoles | undefined;
  readonly named: readonly NamedFileRole[];
  readonly covers: boolean;
  /**
   * For root files, outside every walked directory: the directory of the scope
   * their roles match paths from.
   */
  readonly base?: Directory;
}
