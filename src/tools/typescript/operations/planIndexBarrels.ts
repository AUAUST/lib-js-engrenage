import { basename, dirname } from "node:path";

import { camel } from "@auaust/toolkit";
import { toArray } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";
import { getOwn } from "@auaust/toolkit/object";

import {
  collectStructureNodes,
  isPlaced,
  listNamespaceDirectories,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure/index.ts";
import { listRoleModules } from "#tools/typescript/operations/listRoleModules.ts";
import { collectRoleNodes } from "#tools/typescript/utils/collectRoleNodes.ts";
import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import { locateDomain } from "#tools/typescript/utils/locateDomain.ts";
import type { ResolvedRoleContract } from "#batiment/roles/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { BarrelPlan } from "#tools/typescript/types/BarrelPlan.ts";
import type { ModuleMatcher } from "#tools/typescript/types/ModuleMatcher.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";
import type { Files } from "#types/Files.ts";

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

    const reexports = subdirectories.flatMap((name) => {
      const barrel = plan(`${directory}/${name}`);

      return barrel === undefined
        ? []
        : { file: barrel.file, name: camel(name) };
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

export async function planIndexBarrels(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  isModule: ModuleMatcher,
): Promise<BarrelPlan[]> {
  const { root, roles, indexFile } = environment;

  const directories = listNamespaceDirectories(environment);

  const owners = collectStructureNodes(root).filter((node) => {
    return node.kind !== "role";
  });

  const roleNodes = owners.flatMap((owner) => {
    const domain = locateDomain(environment, owner);

    return collectRoleNodes(owner).map((node) => {
      return {
        node,
        domain,
        atRoot: directories.some(({ node: top }) => top === owner),
      };
    });
  });

  const barrels = await Promise.all(
    roleNodes.map(async ({ node, domain, atRoot }) => {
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
