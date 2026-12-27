import type { ListWarnings, OptionPath } from "@auaust/nexus/options";

import type { LoadedConfig } from "#project/config/types";

/**
 * Where the list option at `path` stands, for one resolved outside the section
 * of `key` declaring it, its findings naming the source setting it.
 */
export async function createListWarnings(
  config: LoadedConfig,
  key: string,
  path: OptionPath,
): Promise<ListWarnings> {
  const { report, configFile = "config" } = config.context;

  const origin = await config.origin(key, path);

  return {
    path,
    report,
    locate() {
      return origin.kind === "declaration" ? configFile : origin.source;
    },
  };
}
