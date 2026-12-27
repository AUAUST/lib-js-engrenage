import { filter, flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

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
  const owners = filter(collectStructureNodes(environment.root), (node) => {
    return node.kind !== "role";
  });

  const barrels = await awaitAll(
    map(owners, (owner) => {
      return planOwnerBarrels(filesystem, environment, owner, isModule);
    }),
  );

  return flat(barrels);
}
