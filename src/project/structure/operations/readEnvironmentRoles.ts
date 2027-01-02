import {
  filter,
  find,
  flat,
  includes,
  join,
  map,
  some,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listNamespaceRoles, type NamespaceRoles } from "#batiment/roles";
import {
  locateSource,
  memoizeByContext,
  type ConfigResolver,
} from "#project/config";
import {
  listNamespaceEnvironments,
  readEnvironmentLanguages,
} from "#project/environments";
import { listContributedRoles } from "#project/structure/operations/listContributedRoles.ts";
import { readStructureOption } from "#project/structure/operations/readStructureOption.ts";

const readsFor = memoizeByContext(() => {
  return new Map<string, Promise<NamespaceRoles | undefined>>();
});

async function createEnvironmentRoles(
  config: ConfigResolver,
  environment: string,
  environments: readonly string[],
  scoped: boolean,
): Promise<NamespaceRoles | undefined> {
  const {
    key,
    option,
    layout,
  } = await readStructureOption(config, environment);

  if (!option.enabled) {
    return;
  }

  const selections = await awaitAll(
    map(environments, (name) => readEnvironmentLanguages(config, name)),
  );

  const languages = flat(selections);
  const indexing = find(languages, ({ indexFile }) => indexFile !== undefined);

  const [
    { defaults, available, contributors },
    effects,
    { verbatimModuleSyntax: typeImports },
    { published },
    contract,
    source,
  ] = await awaitAll([
    listContributedRoles(config, environment, languages),
    config.resolve("effects"),
    config.resolve("typescript.options"),
    config.resolve("traits"),
    config.resolve("roles.contract"),
    option.roles === undefined
      ? undefined
      : locateSource(config, key, [environment, "roles"]),
  ]);

  const omitRoles = scoped
    ? filter(option.omitRoles, (name) => {
        return some(defaults, (role) => role.name === name);
      })
    : option.omitRoles;

  const { roles: layoutRoles, modules } = layout?.nature === "recursive"
    ? layout
    : { roles: [], modules: undefined };

  const roles = listNamespaceRoles({
    ...option,
    omitRoles,
    namespace: environment,
    defaults,
    layoutRoles: modules === undefined
      ? layoutRoles
      : [...layoutRoles, modules],
  });

  const named = new Set(map([...roles, ...defaults], ({ name }) => name));

  return {
    roles,
    available: filter(available, ({ name }) => !named.has(name)),
    locate(role) {
      if (source !== undefined && includes(option.roles, role) === true) {
        return source;
      }

      const contributor = contributors.get(role.name);

      return contributor === undefined
        ? `the default roles of ${environment}`
        : `the roles of ${contributor}`;
    },
    contract,
    languageIndexFile: indexing?.indexFile,
    fallback: find(roles, (role) => role === modules)?.name,
    effects,
    typeImports,
    published,
  };
}

/**
 * Reads an environment's roles, once per config context, their default presets
 * and fallback index file from the languages `environments` select, by default
 * all its namespace covers. Given `environments`, `omitRoles` must name defaults
 * of the whole namespace, and drops only those of `environments`.
 *
 * @returns Nothing when the environment's structure is disabled.
 */
export async function readEnvironmentRoles(
  config: ConfigResolver,
  environment: string,
  environments?: readonly string[],
): Promise<NamespaceRoles | undefined> {
  const covered = (
    environments ??
    (await listNamespaceEnvironments(config, (_kind, name) => {
      return name === environment;
    }))
  );

  const reads = readsFor(config.context);
  const key = join([environment, ...covered], "\0");

  if (environments !== undefined) {
    // @debt a scoped read runs the namespace-wide read only for its omitRoles check, discarding its roles, instead of one validation both reads share
    await readEnvironmentRoles(config, environment);
  }

  let read = reads.get(key);

  if (read === undefined) {
    read = createEnvironmentRoles(
      config,
      environment,
      covered,
      environments !== undefined,
    );

    reads.set(key, read);
  }

  return read;
}
