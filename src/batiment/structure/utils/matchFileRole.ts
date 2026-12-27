import { matchesGlob } from "node:path";

import { find, some } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import {
  getIndexFile,
  listStaticFileGlobs,
  type ResolvedRoles,
} from "#batiment/roles";
import { indexRoleName } from "#batiment/roles/constants";
import type { NamedFileRole } from "#batiment/structure/types";
import type { Globs } from "#types";

function matchesAny(name: string, globs: Globs) {
  return some(globs, (glob) => matchesGlob(name, glob));
}

export function matchFileRole(
  name: string,
  {
    named,
    enclosing,
    roles,
  }: {
    named: readonly NamedFileRole[];
    enclosing: string | undefined;
    roles: ResolvedRoles | undefined;
  },
): string | undefined {
  const nested = find(named, ({ globs }) => matchesAny(name, globs));

  if (nested !== undefined) {
    return nested.name;
  }

  if (enclosing !== undefined) {
    return enclosing;
  }

  if (roles === undefined) {
    return;
  }

  if (name === getIndexFile(roles)) {
    return indexRoleName;
  }

  return find(entries(roles.roles), ([, contract]) => {
    return matchesAny(name, listStaticFileGlobs(contract.file));
  })?.[0];
}
