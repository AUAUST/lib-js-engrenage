import { map } from "@auaust/toolkit/array";

import type { LayoutContext } from "#batiment/scopes";
import type { ConfigResolver } from "#project/config";

/**
 * Reads what an environment's `layout` option resolves against: the names of
 * the contributed layouts.
 */
export async function readLayoutContext(
  config: ConfigResolver,
): Promise<LayoutContext> {
  const layouts = await config.context.registry.contributions(
    "layouts",
    config,
  );

  return { layouts: map(layouts, ({ entry }) => entry.name) };
}
