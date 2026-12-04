import {
  collectStructureNodes,
  type NamespaceStructure,
} from "#batiment/structure";
import { listDomainModules } from "#tools/typescript/operations/listDomainModules.ts";
import { isCollected } from "#tools/typescript/utils/isCollected.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelModule } from "#tools/typescript/types/BarrelModule.ts";

export async function listCollectedModules(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  roles: readonly string[],
  isModule: ModuleMatcher,
): Promise<BarrelModule[]> {
  if (roles.length === 0) {
    return [];
  }

  const domains = collectStructureNodes(environment.root).filter((node) => {
    return node.kind === "domain";
  });

  const modules = await Promise.all(
    domains.map((domain) => {
      return listDomainModules(
        filesystem,
        domain,
        environment,
        (role, contract) => {
          return roles.includes(role) && isCollected(contract);
        },
        isModule,
      );
    }),
  );

  return modules.flat();
}
