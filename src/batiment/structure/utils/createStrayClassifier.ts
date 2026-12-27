import { matchesGlob, posix } from "node:path";

import {
  filter,
  find,
  flatMap,
  includes,
  map,
  some,
} from "@auaust/toolkit/array";
import { entries, freeze } from "@auaust/toolkit/object";

import {
  getFileEnvironment,
  type EnvironmentPlacements,
  type RegisteredEnvironment,
} from "#batiment/environments";
import {
  listStaticFileGlobs,
  registerRoles,
  type RoleRegistry,
} from "#batiment/roles";
import { createScopeFinder, getNamespaceId } from "#batiment/scopes";
import { isCatchAllGlob } from "#batiment/structure/utils/isCatchAllGlob.ts";
import type { LanguageRegistry } from "#batiment/languages";
import type { DeclaredNamespace, StrayFile } from "#batiment/structure/types";
import type { Directory, File } from "#types";

function listNamedRoles(
  scope: Directory,
  { name, roles, declared }: DeclaredNamespace,
) {
  if (roles === undefined) {
    return [];
  }

  const registry: RoleRegistry = {
    contracts: { ...declared?.defined.contracts },
    aliases: { ...declared?.defined.aliases },
  };

  registerRoles({
    owner: undefined,
    path: `${name}.roles`,
    option: [name, "roles"],
    roles: roles.roles,
    locate: roles.locate,
    registry,
    contract: roles.contract,
    published: roles.published,
  });

  return map(entries(registry.contracts), ([role, { file }]) => {
    return {
      name,
      namespace: getNamespaceId(scope, name),
      role,
      globs: filter(listStaticFileGlobs(file), (glob) => !isCatchAllGlob(glob)),
    };
  });
}

/**
 * Creates the function finding why a file matches no role of the namespace
 * `name`, its environment read from the nearest scope registering it.
 */
export function createStrayClassifier({
  scope,
  namespaces,
  languages,
  registered,
  placements,
}: {
  scope: Directory;
  namespaces: readonly DeclaredNamespace[];
  languages: LanguageRegistry;
  registered: readonly RegisteredEnvironment[];
  placements: EnvironmentPlacements;
}): (name: string, file: File) => StrayFile {
  const namedRoles = flatMap(namespaces, (namespace) => {
    return listNamedRoles(scope, namespace);
  });

  function findEnvironment(file: File): RegisteredEnvironment | undefined {
    const environment = getFileEnvironment(placements, file);

    const candidates = filter(registered, ({ registration }) => {
      return registration.name === environment;
    });

    // @debt a scope registering the environment without placing it wins over the enclosing scope whose placement covers the file, since placements do not name the scope they come from
    const owner = createScopeFinder(
      map(candidates, (candidate) => candidate.scope),
    )(file);

    return find(candidates, (candidate) => candidate.scope === owner);
  }

  return function classifyStray(name, file) {
    const language = languages.languageOf(file);
    const environment = findEnvironment(file);

    if (language !== undefined && environment !== undefined) {
      const selected = map(environment.languages, (choice) => choice.name);

      if (!includes(selected, language.name)) {
        return freeze({
          code: "unselected-language",
          file,
          language: language.name,
          environment: environment.registration.name,
          selected: freeze(selected),
        });
      }
    }

    const roles = map(
      filter(namedRoles, (candidate) => {
        return (
          candidate.name !== name &&
          some(candidate.globs, (glob) => {
            return matchesGlob(posix.basename(file), glob);
          })
        );
      }),
      ({ namespace, role }) => freeze({ namespace, role }),
    );

    return roles.length === 0
      ? freeze({ code: "unclassified-file", file })
      : freeze({
          code: "mislocated-file",
          file,
          roles: freeze(roles),
        });
  };
}
