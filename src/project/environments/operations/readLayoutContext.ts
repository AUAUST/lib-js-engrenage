import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import type { LayoutContext } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";

/**
 * Reads what an environment's `layout` option resolves against: the names of
 * the contributed layouts.
 */
export async function readLayoutContext(
  config: ConfigResolver,
): Promise<LayoutContext> {
  const { registry } = config.context;

  const [lazy, stated] = await awaitAll([
    registry.contributions("layouts", config),
    registry.contributions("layoutDefinitions", config),
  ]);

  return { layouts: map([...lazy, ...stated], ({ entry }) => entry.name) };
}
