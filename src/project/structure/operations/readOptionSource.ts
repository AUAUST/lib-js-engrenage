import { freeze } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import type { OptionSource } from "#batiment/report";
import type { ConfigResolver } from "#project/config";

/**
 * The option at `path` of the config's `key`, with the layer that set it.
 */
export async function readOptionSource(
  config: ConfigResolver,
  key: string,
  path: OptionPath,
): Promise<OptionSource> {
  return freeze({
    key,
    path,
    origin: await config.origin(key, path),
  });
}
