import { filter, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { getFileEnvironment } from "#batiment/environments";
import { readEnvironmentLanguages } from "#project/environments/operations/readEnvironmentLanguages.ts";
import type { LanguageEntry } from "#batiment/languages";
import type { ConfigResolver } from "#project/config";
import type { LanguageExtensions } from "#project/environments/types";
import type { File } from "#types";

/**
 * Reads the extensions the languages `includes` accepts have in each environment
 * of the scope `config` resolves, among those it selects, as that environment's
 * language options resolve them, looked up by the environment covering a file.
 */
export async function createLanguageExtensions(
  config: ConfigResolver,
  includes: (language: LanguageEntry) => boolean,
): Promise<LanguageExtensions> {
  const context = await config.resolve("structure.context");

  const { environments } = await context.discover();

  const registered = filter(environments.registered, ({ scope }) => {
    return scope === config.context.scopeDir;
  });

  const selected = await awaitAll(
    map(registered, async ({ registration: { name } }) => {
      const languages = await readEnvironmentLanguages(config, name);

      const extensions = flatMap(
        filter(languages, includes),
        (language) => language.extensions,
      );

      return [name, extensions] as const;
    }),
  );

  const extensions = new Map(selected);

  return (file: File) => {
    const environment = getFileEnvironment(environments.placements, file);

    if (environment === undefined) {
      throw new Error(
        `${file} lies in no environment, so no language options give its extensions`,
      );
    }

    return extensions.get(environment) ?? [];
  };
}
