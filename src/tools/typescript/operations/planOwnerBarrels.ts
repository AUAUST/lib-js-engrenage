import { basename, dirname } from "node:path";

import { camel } from "@auaust/toolkit";
import { toArray } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";
import { getOwn } from "@auaust/toolkit/object";

import {
  isPlaced,
  listNamespaceDirectories,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure";
import { listRoleModules } from "#tools/typescript/operations/listRoleModules.ts";
import { collectRoleNodes } from "#tools/typescript/utils/collectRoleNodes.ts";
import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import { locateDomain } from "#tools/typescript/utils/locateDomain.ts";
import type { ResolvedRoleContract } from "#batiment/roles";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelExport, BarrelPlan } from "#tools/typescript/types";
import type { Directory, File, Files } from "#types";

function planRoleBarrels(
  node: StructureNode,
  contract: ResolvedRoleContract,
  files: Files,
  { indexFile, domain }: { indexFile: File; domain: Directory },
): BarrelPlan[] {
  const plans: BarrelPlan[] = [];

  function plan(directory: Directory): BarrelPlan | undefined {
    const nested = files.filter((file) => {
      return isBelow(directory, file) && dirname(file) !== directory;
    });

    const subdirectories = toArray(
      unique(
        nested.map((file) => {
          return file.slice(directory.length + 1).split("/")[0] ?? file;
        }),
      ),
    );

    const reexports = subdirectories.flatMap((name): BarrelExport[] => {
      const barrel = plan(`${directory}/${name}`);

      if (barrel === undefined) {
        return [];
      }

      return [
        {
          file: barrel.file,
          ...(contract.categories === true ? { name: camel(name) } : {}),
          typeOnly: contract.typeOnly,
        },
      ];
    });

    const modules = files.filter((file) => {
      return dirname(file) === directory && basename(file) !== indexFile;
    });

    if (modules.length === 0 && reexports.length === 0) {
      return;
    }

    const barrel: BarrelPlan = {
      file: `${directory}/${indexFile}`,
      node,
      modules: modules.map((file) => {
        return {
          file,
          contract,
          domain,
        };
      }),
      reexports,
    };

    plans.push(barrel);

    return barrel;
  }

  plan(node.path);

  return plans;
}

/**
 * The barrels of the roles `owner`, a domain or namespace node, holds: one
 * in each role directory whose role places an `index`, and one in each
 * of its subdirectories, re-exported as a namespace only when the role
 * declares `categories`.
 */
export async function planOwnerBarrels(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  owner: StructureNode,
  isModule: ModuleMatcher,
): Promise<BarrelPlan[]> {
  const { roles, indexFile } = environment;

  if (indexFile === undefined) {
    return [];
  }

  const domain = locateDomain(environment, owner);

  const atRoot = listNamespaceDirectories(environment).some(({ node }) => {
    return node === owner;
  });

  const barrels = await Promise.all(
    collectRoleNodes(owner).map(async (node) => {
      const contract = node.role === undefined
        ? undefined
        : getOwn(roles, node.role)?.contract;

      if (contract === undefined || !isPlaced(contract.index, atRoot)) {
        return [];
      }

      const files = await listRoleModules(filesystem, node, isModule);

      return planRoleBarrels(node, contract, files, {
        indexFile,
        domain,
      });
    }),
  );

  return barrels.flat();
}
