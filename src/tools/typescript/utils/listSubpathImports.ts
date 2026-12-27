import { filter, map, sort } from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { importPrefix } from "#tools/typescript/constants";
import type { Alias } from "#batiment/structure";

export function listSubpathImports(
  aliases: readonly Alias[],
): Record<string, string> {
  const imports = map(
    filter(aliases, ({ key }) => {
      return startsWith(key, importPrefix);
    }),
    ({ key, target }) => {
      return [key, target] as const;
    },
  );

  return record(
    sort(imports, ([a], [b]) => {
      return a < b ? -1 : a > b ? 1 : 0;
    }),
  );
}
