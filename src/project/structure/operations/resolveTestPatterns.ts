import { listNamespaces } from "#batiment/scopes/index.ts";
import {
  composeVariantPatterns,
  readTestsExtension,
} from "#project/environments/index.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * Resolves the file patterns of each test variant the project's namespace kinds
 * declare, by variant name.
 */
export async function resolveTestPatterns(
  config: ConfigResolver,
): Promise<Readonly<Partial<Record<string, Globs>>>> {
  const [option, tree, extension] = await Promise.all([
    config.resolve("tests.options"),
    config.resolve("scopes"),
    readTestsExtension(config),
  ]);

  // @debt every kind's variants take their location from the tests environment's options, so a variant kind placed outside `tests.options.location` matches no file
  const variants = listNamespaces(tree).flatMap(({ kind }) => {
    return kind.variants ?? [];
  });

  return composeVariantPatterns(option, variants, extension);
}
