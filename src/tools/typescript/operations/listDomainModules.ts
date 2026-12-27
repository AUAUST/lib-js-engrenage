import { basename, matchesGlob, posix } from "node:path";

import { find, flat, flatMap, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, getOwn } from "@auaust/toolkit/object";

import {
  isPlaced,
  listNamespaceDirectories,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure";
import { isGeneratedBarrel } from "#tools/typescript/operations/isGeneratedBarrel.ts";
import { listRoleModules } from "#tools/typescript/operations/listRoleModules.ts";
import { collectRoleNodes } from "#tools/typescript/utils/collectRoleNodes.ts";
import { locateDomain } from "#tools/typescript/utils/locateDomain.ts";
import type { ResolvedRoleContract } from "#batiment/roles";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelModule } from "#tools/typescript/types";
import type { File } from "#types";

// @debt re-derives the role of each file inside a role directory from `fileNames`, which the structure walker already classifies; the resolved structure could carry each role node's files with their roles
function nameRoleFiles(node: StructureNode) {
  const named = entries(node.fileNames ?? {});

  return (file: File): string | undefined => {
    const name = posix.relative(node.path, file);

    const nested = find(named, ([, globs]) => {
      return some(globs, (glob) => matchesGlob(name, glob));
    });

    return nested?.[0] ?? node.role;
  };
}

export async function listDomainModules(
  filesystem: Filesystem,
  domain: StructureNode,
  environment: NamespaceStructure,
  accepts: (role: string, contract: ResolvedRoleContract) => boolean,
  isModule: ModuleMatcher,
): Promise<BarrelModule[]> {
  const { roles, indexFile } = environment;
  const location = locateDomain(environment, domain);

  const atRoot = some(listNamespaceDirectories(environment), ({ node }) => {
    return node === domain;
  });

  function toModule(file: File, role: string | undefined): BarrelModule[] {
    const contract = role === undefined
      ? undefined
      : getOwn(roles, role)?.contract;

    if (role === undefined || contract === undefined) {
      return [];
    }

    const isListed = (
      accepts(role, contract) &&
      isModule(file) &&
      !(isPlaced(contract.index, atRoot) && basename(file) === indexFile)
    );

    return isListed
      ? [
          {
            file,
            contract,
            domain: location,
          },
        ]
      : [];
  }

  const fileModules = flatMap(
    entries(domain.roleFiles ?? {}),
    ([role, files]) => {
      return flatMap(files, (file) => toModule(file, role));
    },
  );

  const directoryModules = await awaitAll(
    map(collectRoleNodes(domain), async (node) => {
      const files = await listRoleModules(filesystem, node, isModule);

      const roleOf = nameRoleFiles(node);

      const modules = await awaitAll(
        map(files, async (file) => {
          const isStaleBarrel = (
            basename(file) === indexFile &&
            (await isGeneratedBarrel(filesystem, file))
          );

          return isStaleBarrel ? [] : toModule(file, roleOf(file));
        }),
      );

      return flat(modules);
    }),
  );

  return [...fileModules, ...flat(directoryModules)];
}
