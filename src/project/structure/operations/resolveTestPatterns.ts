import { flatMap } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listNamespaces } from "#batiment/scopes";
import {
  composeVariantPatterns,
  readTestsExtension,
} from "#project/environments";
import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types";

/**
 * Resolves the file patterns of each test variant the project's namespace kinds
 * declare, by variant name.
 */
export async function resolveTestPatterns(
  config: ConfigResolver,
): Promise<Readonly<Partial<Record<string, Globs>>>> {
  const [option, tree, extension] = await awaitAll([
    config.resolve("tests.options"),
    config.resolve("scopes"),
    readTestsExtension(config),
  ]);

  // @debt every kind's variants take their location from the tests environment's options, so a variant kind placed outside `tests.options.location` matches no file
  const variants = flatMap(listNamespaces(tree), ({ kind }) => {
    return kind.variants ?? [];
  });

  return composeVariantPatterns(option, variants, extension);
}
