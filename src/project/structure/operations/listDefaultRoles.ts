import { every, filter, includes, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import {
  readScopeNamespaces,
  type EnvironmentLanguage,
} from "#project/environments";
import type { Role } from "#batiment/roles";
import type { ConfigResolver } from "#project/config";

/**
 * Lists the default roles of the `namespace` kind for `languages`.
 */
export async function listDefaultRoles(
  config: ConfigResolver,
  namespace: string,
  languages: readonly EnvironmentLanguage[],
): Promise<readonly Role[]> {
  const [contributions, traits, namespaces] = await awaitAll([
    config.context.registry.contributions("roles", config),
    config.resolve("traits"),
    readScopeNamespaces(config),
  ]);

  const discovered = getOwn(namespaces, namespace);

  if (discovered?.active !== true) {
    return [];
  }

  const kind = discovered.kind.name;

  const selected = new Set(map(languages, ({ name }) => name));

  const entries = filter(
    map(contributions, ({ entry }) => entry),
    ({ environments: kinds, traits: required = [], languages: served }) => {
      return (
        includes(kinds, kind) &&
        every(required, (trait) => traits[trait]) &&
        (served === undefined || some(served, (name) => selected.has(name)))
      );
    },
  );

  return awaitAll(
    map(entries, async (entry) => {
      const preset = await loadLazy(entry);

      const role = preset();

      if (role.name !== entry.name) {
        throw new Error(
          `The "${entry.name}" roles contribution creates the "${role.name}" role; name the contribution after the role it creates`,
        );
      }

      return role;
    }),
  );
}
