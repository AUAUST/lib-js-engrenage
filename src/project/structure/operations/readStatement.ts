import { freeze } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import { readOptionSource } from "#project/structure/operations/readOptionSource.ts";
import type { OptionSource } from "#batiment/report";
import type { ConfigResolver } from "#project/config";

/**
 * A `value` the config states at `path` of its `key`, with that option as its
 * source; `undefined` for one it leaves unset.
 */
export async function readStatement<Value>(
  config: ConfigResolver,
  { key, path }: { key: string; path: OptionPath },
  value: Value | undefined,
): Promise<
  { readonly value: Value; readonly config: OptionSource } | undefined
> {
  return value === undefined
    ? undefined
    : freeze({
        value,
        config: await readOptionSource(config, key, path),
      });
}
