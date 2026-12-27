import { flatMap, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, freeze, fromEntries } from "@auaust/toolkit/object";

import { getNamespaceId } from "#batiment/scopes";
import { readEnvironmentLanguages } from "#project/environments/operations/readEnvironmentLanguages.ts";
import type { ConfigResolver } from "#project/config";
import type { ForeignNamespace } from "#project/environments/types";

/**
 * Lists every scope's active top-level namespaces whose kind is of level
 * `foreign`, with the languages the environment registration placing each
 * selects and their extensions.
 */
export async function listForeignNamespaces(
  config: ConfigResolver,
): Promise<readonly ForeignNamespace[]> {
  const context = await config.resolve("structure.context");

  const { namespaces, environments } = await context.discover();

  const foreign = flatMap(entries(namespaces), ([scope, discovered]) => {
    return flatMap(entries(discovered ?? {}), ([name, namespace]) => {
      return namespace?.active && namespace.kind.level === "foreign"
        ? [
            {
              scope,
              name,
              namespace,
            },
          ]
        : [];
    });
  });

  return freeze(
    await awaitAll(
      map(foreign, async ({ scope, name, namespace }) => {
        const registered = some(environments.registered, (environment) => {
          return (
            environment.scope === scope &&
            environment.registration.name === name
          );
        });

        const languages = registered
          ? await readEnvironmentLanguages(
              await config.context.scope(scope),
              name,
            )
          : [];

        return freeze({
          id: getNamespaceId(scope, name),
          name,
          scope,
          dirs: namespace.dirs,
          globs: freeze([
            ...map(namespace.dirs, (dir) => `${dir}/**`),
            ...namespace.rootFiles,
          ]),
          languages: freeze(map(languages, (language) => language.name)),
          extensions: freeze(
            fromEntries(
              map(languages, ({ name: language, extensions }) => {
                return [language, extensions] as const;
              }),
            ),
          ),
        });
      }),
    ),
  );
}
