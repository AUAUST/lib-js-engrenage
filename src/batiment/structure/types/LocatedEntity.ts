import type { ResolvedRoles } from "#batiment/roles";
import type { Entity } from "#batiment/structure/types/Entity.ts";
import type { NamedFileRole } from "#batiment/structure/types/NamedFileRole.ts";

export interface LocatedEntity {
  readonly entity: Entity;
  readonly roles: ResolvedRoles | undefined;
  readonly named: readonly NamedFileRole[];
  readonly covers: boolean;
}
