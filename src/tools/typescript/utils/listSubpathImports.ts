import { sort } from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";

import { importPrefix } from "#tools/typescript/constants.ts";
import type { Alias } from "#batiment/structure/index.ts";

export function listSubpathImports(
  aliases: readonly Alias[],
): Record<string, string> {
  const imports = aliases
    .filter(({ key }) => key.startsWith(importPrefix))
    .map(({ key, target }) => [key, target] as const);

  return record(
    sort(imports, ([a], [b]) => {
      return a < b ? -1 : a > b ? 1 : 0;
    }),
  );
}
