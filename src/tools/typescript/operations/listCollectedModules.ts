import { filter, flat, includes, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  collectStructureNodes,
  type NamespaceStructure,
} from "#batiment/structure";
import { listDomainModules } from "#tools/typescript/operations/listDomainModules.ts";
import { isCollected } from "#tools/typescript/utils/isCollected.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelModule } from "#tools/typescript/types";

export async function listCollectedModules(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  roles: readonly string[],
  isModule: ModuleMatcher,
): Promise<BarrelModule[]> {
  if (roles.length === 0) {
    return [];
  }

  const domains = filter(collectStructureNodes(environment.root), (node) => {
    return node.kind === "domain";
  });

  const modules = await awaitAll(
    map(domains, (domain) => {
      return listDomainModules(
        filesystem,
        domain,
        environment,
        (role, contract) => {
          return includes(roles, role) && isCollected(contract);
        },
        isModule,
      );
    }),
  );

  return flat(modules);
}
