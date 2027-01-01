import { findLast } from "@auaust/toolkit/array";

import type { Parser, Plugin } from "#tools/prettier/types";

export function findParser(
  plugins: readonly Plugin[],
  name: string,
): Parser | undefined {
  return findLast(plugins, (plugin) => {
    return plugin.parsers?.[name] !== undefined;
  })?.parsers?.[name];
}
