import {
  collectStructureNodes,
  type NamespaceStructure,
} from "#batiment/structure";
import { planOwnerBarrels } from "#tools/typescript/operations/planOwnerBarrels.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelPlan } from "#tools/typescript/types";

export async function planIndexBarrels(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  isModule: ModuleMatcher,
): Promise<BarrelPlan[]> {
  const owners = collectStructureNodes(environment.root).filter((node) => {
    return node.kind !== "role";
  });

  const barrels = await Promise.all(
    owners.map((owner) => {
      return planOwnerBarrels(filesystem, environment, owner, isModule);
    }),
  );

  return barrels.flat();
}
