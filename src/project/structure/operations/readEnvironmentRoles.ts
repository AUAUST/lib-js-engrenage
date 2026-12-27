import { map } from "@auaust/toolkit/array";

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
import { listDefaultRoles } from "#project/structure/operations/listDefaultRoles.ts";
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
  const { option, layout } = await readStructureOption(config, environment);

  if (!option.enabled) {
    return;
  }

  const selections = await Promise.all(
    map(environments, (name) => readEnvironmentLanguages(config, name)),
  );

  const languages = selections.flat();
  const indexing = languages.find(({ indexFile }) => indexFile !== undefined);

  const [
    defaults,
    effects,
    { verbatimModuleSyntax: typeImports },
    { published },
    contract,
    source,
  ] = await Promise.all([
    listDefaultRoles(config, environment, languages),
    config.resolve("effects"),
    config.resolve("typescript.options"),
    config.resolve("traits"),
    config.resolve("roles.contract"),
    locateSource(config, `${environment}.options`, [environment, "roles"]),
  ]);

  const omitRoles = scoped
    ? option.omitRoles?.filter((name) => {
        return defaults.some((role) => role.name === name);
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

  return {
    roles,
    locate(role) {
      return option.roles?.includes(role) === true
        ? source
        : `the default roles of ${environment}`;
    },
    contract,
    languageIndexFile: indexing?.indexFile,
    fallback: roles.find((role) => role === modules)?.name,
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
  const key = [environment, ...covered].join("\0");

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
