import { basename, matchesGlob, posix } from "node:path";

import { entries, getOwn } from "@auaust/toolkit/object";

import {
  isPlaced,
  listNamespaceDirectories,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure/index.ts";
import { isGeneratedBarrel } from "#tools/typescript/operations/isGeneratedBarrel.ts";
import { listRoleModules } from "#tools/typescript/operations/listRoleModules.ts";
import { collectRoleNodes } from "#tools/typescript/utils/collectRoleNodes.ts";
import { locateDomain } from "#tools/typescript/utils/locateDomain.ts";
import type { ResolvedRoleContract } from "#batiment/roles/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { BarrelModule } from "#tools/typescript/types/BarrelModule.ts";
import type { ModuleMatcher } from "#tools/typescript/types/ModuleMatcher.ts";
import type { File } from "#types/File.ts";

// @debt re-derives the role of each file inside a role directory from `fileNames`, which the structure walker already classifies; the resolved structure could carry each role node's files with their roles
function nameRoleFiles(node: StructureNode) {
  const named = entries(node.fileNames ?? {});

  return (file: File): string | undefined => {
    const name = posix.relative(node.path, file);

    const nested = named.find(([, globs]) => {
      return globs.some((glob) => matchesGlob(name, glob));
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

  const atRoot = listNamespaceDirectories(environment).some(({ node }) => {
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

  const fileModules = entries(domain.roleFiles ?? {}).flatMap(
    ([role, files]) => {
      return files.flatMap((file) => toModule(file, role));
    },
  );

  const directoryModules = await Promise.all(
    collectRoleNodes(domain).map(async (node) => {
      const files = await listRoleModules(filesystem, node, isModule);

      const roleOf = nameRoleFiles(node);

      const modules = await Promise.all(
        files.map(async (file) => {
          const isStaleBarrel = (
            basename(file) === indexFile &&
            (await isGeneratedBarrel(filesystem, file))
          );

          return isStaleBarrel ? [] : toModule(file, roleOf(file));
        }),
      );

      return modules.flat();
    }),
  );

  return [...fileModules, ...directoryModules.flat()];
}
