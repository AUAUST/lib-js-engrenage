import { posix } from "node:path";

import { filter, filterMap, map, some } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import { planOwnerBarrels } from "#tools/typescript/operations/planOwnerBarrels.ts";
import { collectRoleNodes } from "#tools/typescript/utils/collectRoleNodes.ts";
import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import type { ResolvedRoleContract } from "#batiment/roles";
import type { NamespaceStructure, StructureNode } from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelModule, BarrelPlan } from "#tools/typescript/types";

/**
 * `modules` with each role directory of `owner` holding a barrel, its role one
 * `accepts`, re-exported through that barrel in place of the modules below it.
 */
export async function routeRoleBarrels(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  owner: StructureNode,
  {
    modules,
    accepts,
    isModule,
  }: {
    modules: readonly BarrelModule[];
    accepts(role: string, contract: ResolvedRoleContract): boolean;
    isModule: ModuleMatcher;
  },
): Promise<Pick<BarrelPlan, "modules" | "reexports">> {
  const { roles, indexFile } = environment;

  if (indexFile === undefined) {
    return { modules, reexports: [] };
  }

  const ownerBarrels = await planOwnerBarrels(
    filesystem,
    environment,
    owner,
    isModule,
  );

  const planned = new Set(map(ownerBarrels, ({ file }) => file));

  const barrelled = filterMap(collectRoleNodes(owner), (node) => {
    const contract = node.role === undefined
      ? undefined
      : getOwn(roles, node.role)?.contract;

    const barrel = posix.join(node.path, indexFile);

    const isRouted = (
      node.role !== undefined &&
      contract !== undefined &&
      accepts(node.role, contract) &&
      planned.has(barrel)
    );

    return isRouted
      ? {
          node,
          barrel,
          contract,
        }
      : undefined;
  });

  return {
    modules: filter(modules, ({ file }) => {
      return !some(barrelled, ({ node }) => isBelow(node.path, file));
    }),
    reexports: map(barrelled, ({ barrel, contract }) => {
      return {
        file: barrel,
        typeOnly: contract.typeOnly,
      };
    }),
  };
}
