import type { ListWarnings } from "@auaust/nexus/options";

import { createListWarnings, type LoadedConfig } from "#project/config";
import type { TsconfigKey } from "#project/tsconfig";

/**
 * Where the list `field` of the `tsconfig` option of `key` stands, for
 * its findings.
 */
export function createTsconfigListWarnings(
  config: LoadedConfig,
  key: TsconfigKey,
  field: string,
): Promise<ListWarnings> {
  return key === "tests.dist"
    ? createListWarnings(config, "tests.options", [
        "tests",
        "dist",
        "tsconfig",
        field,
      ])
    : createListWarnings(config, "environments", [
        "environments",
        key,
        "tsconfig",
        field,
      ]);
}
