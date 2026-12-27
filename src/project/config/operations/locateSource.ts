import type { OptionPath } from "@auaust/nexus/options";

import type { ConfigResolver } from "#project/config/types";

/**
 * Names the source setting the option at `path`, under the input of `key`, else
 * the config it would be set in.
 */
export async function locateSource(
  config: ConfigResolver,
  key: string,
  path: OptionPath,
): Promise<string> {
  const { configFile, root } = config.context;

  const origin = await config.origin(key, path);

  return origin.kind === "declaration" ? (configFile ?? root) : origin.source;
}
