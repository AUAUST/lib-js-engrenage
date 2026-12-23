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
  const [contributions, traits, namespaces] = await Promise.all([
    config.context.registry.contributions("roles", config),
    config.resolve("traits"),
    readScopeNamespaces(config),
  ]);

  const discovered = getOwn(namespaces, namespace);

  if (discovered?.active !== true) {
    return [];
  }

  const kind = discovered.kind.name;

  const selected = new Set(languages.map(({ name }) => name));

  const entries = contributions
    .map(({ entry }) => entry)
    .filter(
      ({ environments: kinds, traits: required = [], languages: served }) => {
        return (
          kinds.includes(kind) &&
          required.every((trait) => traits[trait]) &&
          (served === undefined || served.some((name) => selected.has(name)))
        );
      },
    );

  return Promise.all(
    entries.map(async (entry) => {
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
