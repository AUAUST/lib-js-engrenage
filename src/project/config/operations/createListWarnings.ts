import type { ListWarnings, OptionPath } from "@auaust/nexus/options";

import { locateSource } from "#project/config/operations/locateSource.ts";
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
  const source = await locateSource(config, key, path);

  return {
    path,
    report: config.context.report,
    locate: () => source,
  };
}
