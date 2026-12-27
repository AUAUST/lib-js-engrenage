import { matchesGlob } from "node:path";

import { find, map, some, toSorted } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import type { Scope, TestVariant } from "#batiment/scopes";
import type { Globs } from "#types";

function sortVariants(
  variants: readonly TestVariant[],
): readonly TestVariant[] {
  return toSorted(variants, (first, second) => {
    return second.marker.length - first.marker.length;
  });
}

/**
 * Resolves the test variant of a file from the variants its namespace declares,
 * the longest marker first, and the globs `testPatterns` holds by variant name.
 */
export function createVariantResolver(
  { namespaces }: Scope,
  testPatterns: Readonly<Partial<Record<string, Globs>>>,
): (namespace: string | undefined, path: string) => string | undefined {
  const variants = new Map(
    map(namespaces, ({ id, kind }) => {
      return [id, sortVariants(kind.variants ?? [])] as const;
    }),
  );

  return function resolveVariant(namespace, path) {
    if (namespace !== undefined) {
      return find(variants.get(namespace), ({ name }) => {
        return some(getOwn(testPatterns, name) ?? [], (glob) => {
          return matchesGlob(path, glob);
        });
      })?.name;
    }
  };
}
