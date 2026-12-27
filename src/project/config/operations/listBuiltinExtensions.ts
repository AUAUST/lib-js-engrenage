import { map, toSorted } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { engrenage } from "#constants";
import { resolvePackageRoot } from "#foundation/data";
import type { BuiltinExtension } from "#project/config/types";

import * as builtins from "#workflows/builtins/entry.ts";

import manifest from "#package.json" with { type: "json" };

/**
 * Engrenage's own extensions in their domains' order, each with engrenage's
 * package root.
 */
export function listBuiltinExtensions(): readonly BuiltinExtension[] {
  const root = resolvePackageRoot(engrenage);

  return map(
    toSorted(entries(builtins), ([left], [right]) => {
      return left < right ? -1 : 1;
    }),
    ([, extension]): BuiltinExtension => {
      return {
        ...extension,
        root,
        package: { name: engrenage, version: manifest.version },
      };
    },
  );
}
