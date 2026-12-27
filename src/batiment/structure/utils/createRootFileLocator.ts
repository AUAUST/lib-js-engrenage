import { matchesGlob } from "node:path";

import { find, map, some } from "@auaust/toolkit/array";
import { freeze, getOwn } from "@auaust/toolkit/object";

import { createStructureEntity } from "#batiment/structure/utils/createStructureEntity.ts";
import type { ResolvedRoles } from "#batiment/roles";
import type { Scope } from "#batiment/scopes";
import type { LocatedEntity } from "#batiment/structure/types";
import type { Globs } from "#types";

/**
 * Locates a file outside every walked directory of `scope` in the top-level
 * namespace whose root files match it, classified by that namespace's roles
 * as a file of its root.
 */
// @debt classifies a project-root file by its environment's roles, without the opt-in roles its namespace's root enables, which classify the files of each of the namespace's directories
export function createRootFileLocator(
  { key, dir, namespaces }: Scope,
  rootFiles: Readonly<Partial<Record<string, Globs>>>,
  rolesOf: (namespace: string) => ResolvedRoles,
): (path: string) => LocatedEntity | undefined {
  const owners = map(namespaces, ({ name }) => {
    return freeze({
      globs: getOwn(rootFiles, name) ?? [],
      located: freeze({
        entity: createStructureEntity(name, dir, key),
        roles: rolesOf(name),
        named: freeze([]),
        covers: false,
        base: dir,
      }),
    });
  });

  return function locateRootFile(path) {
    return find(owners, ({ globs }) => {
      return some(globs, (glob) => matchesGlob(path, glob));
    })?.located;
  };
}
