import { matchesGlob } from "node:path";

import { entries, freeze } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import { projectRoot } from "#batiment/structure/constants";
import { createStructureEntity } from "#batiment/structure/utils/createStructureEntity.ts";
import type { ResolvedRoles } from "#batiment/roles";
import type {
  LocatedEntity,
  RootFilesPlacement,
} from "#batiment/structure/types";

/**
 * Locates a file outside every walked directory in the active top-level
 * namespace whose root files match it, classified by that namespace's roles
 * as a file of its root.
 */
// @debt classifies a project-root file by its environment's roles, without the opt-in roles its namespace's root enables, which classify the files of each of the namespace's directories
export function createRootFileLocator(
  placements: Readonly<Record<string, RootFilesPlacement>>,
  rolesOf: (namespace: string) => ResolvedRoles,
): (path: string) => LocatedEntity | undefined {
  const owners = entries(placements)
    .filter(([, { active }]) => active)
    .map(([name, { rootFiles = [] }]) => {
      return freeze({
        globs: rootFiles,
        located: freeze({
          entity: createStructureEntity(name, projectRoot, rootScope),
          roles: rolesOf(name),
          named: freeze([]),
          covers: false,
        }),
      });
    });

  return function locateRootFile(path) {
    return owners.find(({ globs }) => {
      return globs.some((glob) => matchesGlob(path, glob));
    })?.located;
  };
}
