import { posix } from "node:path";

import { find } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { getIndexFile } from "#batiment/roles";
import { indexRoleName } from "#batiment/roles/constants";
import { isPlaced } from "#batiment/structure/utils/isPlaced.ts";
import { matchFileRole } from "#batiment/structure/utils/matchFileRole.ts";
import type { Entity, LocatedEntity } from "#batiment/structure/types";
import type { File } from "#types";

const roleless = freeze({
  role: undefined,
  fileRole: undefined,
  contract: undefined,
  effects: undefined,
});

/**
 * The role of the file at `path`, none for a test file; the fallback role
 * shows only as `fileRole`. Outside walked directories, roles match its
 * path in its scope.
 */
export function classifyEntityFile(
  path: File,
  { entity, roles, named, base }: LocatedEntity,
  variant: string | undefined,
): Pick<Entity, "role" | "fileRole" | "contract" | "effects"> {
  if (variant !== undefined) {
    return roleless;
  }

  const atRoot = base !== undefined || posix.dirname(path) === entity.path;

  const name = base === undefined
    ? posix.basename(path)
    : posix.relative(base, path);

  const matched = matchFileRole(name, {
    named: atRoot ? named : [],
    enclosing: entity.role,
    roles,
  });

  const nested = find(named, (candidate) => candidate.name === matched);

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

  if (matched !== undefined && matched === roles?.fallback) {
    return freeze({ ...roleless, fileRole: matched });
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
