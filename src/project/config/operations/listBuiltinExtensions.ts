import { map, toSorted } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { engrenage } from "#constants";
import { resolvePackageRoot } from "#foundation/data";
import type { Extension } from "#project/config/types";

import * as builtins from "#workflows/builtins/entry.ts";

/**
 * Engrenage's own extensions by name, each with engrenage's package root.
 */
export function listBuiltinExtensions(): readonly Extension[] {
  const root = resolvePackageRoot(engrenage);

  return map(
    toSorted(values(builtins), (left, right) => {
      return left.name < right.name ? -1 : 1;
    }),
    (extension): Extension => {
      return { ...extension, root };
    },
  );
}
