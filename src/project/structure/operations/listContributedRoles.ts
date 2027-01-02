import {
  every,
  filter,
  includes,
  map,
  partition,
  some,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn, omit } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import {
  readScopeNamespaces,
  type EnvironmentLanguage,
} from "#project/environments";
import type { RoleDefinitionEntry } from "#batiment/definitions";
import type { Role } from "#batiment/roles";
import type { ConfigResolver } from "#project/config";
import type { RolePresetEntry } from "#project/roles";

interface ContributedRoles {
  readonly defaults: readonly Role[];
  /**
   * Those a member enables by name.
   */
  readonly available: readonly Role[];
  /**
   * The extension or package stating each role as data, by role name.
   */
  readonly contributors: ReadonlyMap<string, string>;
}

/**
 * Adapts a lazy `roles` entry onto batiment's slot, its conditions on
 * the project met.
 */
async function loadDefinition(
  entry: RolePresetEntry,
): Promise<RoleDefinitionEntry> {
  const preset = await loadLazy(entry);

  const role = preset();

  if (role.name !== entry.name) {
    throw new Error(
      `The "${entry.name}" roles contribution creates the "${role.name}" role; name the contribution after the role it creates`,
    );
  }

  return { ...role, defaultIn: entry.environments };
}

/**
 * Lists the roles extensions and packages supply to the `namespace` kind for
 * `languages`. A `roles` entry supplies none where its role is no default.
 */
export async function listContributedRoles(
  config: ConfigResolver,
  namespace: string,
  languages: readonly EnvironmentLanguage[],
): Promise<ContributedRoles> {
  const { registry } = config.context;

  const [lazy, stated, traits, namespaces] = await awaitAll([
    registry.contributions("roles", config),
    registry.contributions("roleDefinitions", config),
    config.resolve("traits"),
    readScopeNamespaces(config),
  ]);

  const discovered = getOwn(namespaces, namespace);

  if (discovered?.active !== true) {
    return {
      defaults: [],
      available: [],
      contributors: new Map(),
    };
  }

  const kind = discovered.kind.name;

  const selected = new Set(map(languages, ({ name }) => name));

  const adapted = filter(lazy, ({ entry }) => {
    const { environments, traits: required = [], languages: served } = entry;

    return (
      includes(environments, kind) &&
      every(required, (trait) => traits[trait]) &&
      (served === undefined || some(served, (name) => selected.has(name)))
    );
  });

  const definitions = [
    ...(await awaitAll(map(adapted, ({ entry }) => loadDefinition(entry)))),
    ...map(stated, ({ entry }) => entry),
  ];

  const [defaults, available] = partition(definitions, ({ defaultIn = [] }) => {
    return includes(defaultIn, kind);
  });

  return {
    defaults: map(defaults, (definition) => omit(definition, "defaultIn")),
    available: map(available, (definition) => omit(definition, "defaultIn")),
    contributors: new Map(
      map(stated, ({ entry, extension }) => {
        return [entry.name, extension.name] as const;
      }),
    ),
  };
}
