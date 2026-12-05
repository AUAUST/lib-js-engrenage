import { freeze } from "@auaust/toolkit/object";

import { getIndexFile } from "#batiment/roles";
import { indexRoleName } from "#batiment/roles/constants";
import { isPlaced } from "#batiment/structure/utils/isPlaced.ts";
import { matchFileRole } from "#batiment/structure/utils/matchFileRole.ts";
import type { Entity, LocatedEntity } from "#batiment/structure/types";
import type { Directory } from "#types";

const roleless = freeze({
  role: undefined,
  fileRole: undefined,
  contract: undefined,
  effects: undefined,
});

/**
 * The role of the file `name` in `directory`, none for a test file, whose
 * `variant` is set: tests are never role modules.
 */
export function classifyEntityFile(
  name: string,
  directory: Directory,
  { entity, roles, named }: LocatedEntity,
  variant: string | undefined,
): Pick<Entity, "role" | "fileRole" | "contract" | "effects"> {
  if (variant !== undefined) {
    return roleless;
  }

  const atRoot = directory === entity.path;

  const matched = matchFileRole(name, {
    named: atRoot ? named : [],
    enclosing: entity.role,
    roles,
  });

  const nested = named.find((candidate) => candidate.name === matched);

  if (atRoot && nested !== undefined) {
    return {
      role: nested.name,
      fileRole: nested.name,
      contract: nested.contract,
      effects: nested.contract.effects,
    };
  }

  if (entity.role !== undefined) {
    const isBarrel = (
      entity.contract !== undefined &&
      isPlaced(entity.contract.index, entity.domain === undefined) &&
      roles !== undefined &&
      name === getIndexFile(roles)
    );

    return {
      role: entity.role,
      fileRole: isBarrel ? indexRoleName : undefined,
      contract: entity.contract,
      effects: entity.effects,
    };
  }

  const role = atRoot ? matched : undefined;

  const contract = role === undefined ? undefined : roles?.roles[role];

  return {
    role,
    fileRole: matched,
    contract,
    effects: contract?.effects,
  };
}
