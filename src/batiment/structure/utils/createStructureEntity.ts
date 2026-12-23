import { freeze } from "@auaust/toolkit/object";

import { getNamespaceId } from "#batiment/scopes";
import type { Entity, LineageMember } from "#batiment/structure/types";
import type { Directory } from "#types";

const noLineage: readonly LineageMember[] = freeze([]);

/**
 * An entity at `path` in the top-level namespace named `name` of `scope`, outside
 * every domain and role.
 */
export function createStructureEntity(
  name: string | undefined,
  path: Directory,
  scope: Entity["scope"],
): Entity {
  return freeze({
    scope,
    namespace: name === undefined ? undefined : getNamespaceId(scope, name),
    path,
    kind: undefined,
    group: false,
    lineage: noLineage,
    location: freeze({
      // @debt a file outside every namespace of its scope gets a role location with an empty environment, where it should get no role location
      namespace: name ?? "",
      lineage: freeze([]),
      roles: freeze([]),
    }),
    domain: undefined,
    surface: freeze([]),
    collects: freeze([]),
    publicRoles: freeze([]),
    role: undefined,
    fileRole: undefined,
    contract: undefined,
    effects: undefined,
    public: false,
    variant: undefined,
    environment: undefined,
  });
}
