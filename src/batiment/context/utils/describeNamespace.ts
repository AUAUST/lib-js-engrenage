import { defined } from "@auaust/toolkit/object";

import { describeEnabledRoles } from "#batiment/context/utils/describeEnabledRoles.ts";
import type { StructureContract } from "#batiment/scopes";
import type { StructureNode, StructureOptions } from "#batiment/structure";
import type { Directory } from "#types";

/**
 * What the node of the namespace at `path` holds from its declaration, and from
 * the defaults of the fields extensions contribute.
 */
export function describeNamespace(
  declaration: StructureOptions["namespaces"][string] | undefined,
  contract: StructureContract["namespace"],
  path: Directory,
): Partial<StructureNode> {
  return {
    ...defined({
      layers: declaration?.layers,
      relation: declaration?.relation,
      childKind: declaration?.children,
      purpose: declaration?.purpose,
      debt: declaration?.debt,
    }),
    ...describeEnabledRoles(declaration?.roles),
    contributed: contract.complete(declaration?.contributed ?? {}, {
      path: [path],
    }),
  };
}
