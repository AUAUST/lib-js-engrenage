import { map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import type { NamespacePlacementEntry } from "#batiment/definitions";
import type { ConfigResolver } from "#project/config";

/**
 * Lists the top-level namespaces the extensions active in the scope `config`
 * resolves place there, as they state them.
 */
export async function listNamespacePlacements(
  config: ConfigResolver,
): Promise<readonly NamespacePlacementEntry[]> {
  const placements = await config.context.registry.contributions(
    "namespacePlacements",
    config,
  );

  return freeze(map(placements, ({ entry }) => entry));
}
