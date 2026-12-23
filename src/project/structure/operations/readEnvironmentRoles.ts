import { toSorted } from "@auaust/toolkit/array";

import { listNamespaceRoles, type NamespaceRoles } from "#batiment/roles";
import { memoizeByContext, type ConfigResolver } from "#project/config";
import { listNamespaceEnvironments } from "#project/environments";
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

  const [
    defaults,
    effects,
    { verbatimModuleSyntax: typeImports },
    { published },
    contract,
  ] = await Promise.all([
    listDefaultRoles(config, environment, environments),
    config.resolve("effects"),
    config.resolve("typescript.options"),
    config.resolve("traits"),
    config.resolve("roles.contract"),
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
    contract,
    fallback: roles.find((role) => role === modules)?.name,
    effects,
    typeImports,
    published,
  };
}

/**
 * Reads the roles of an environment, its default role presets those of the
 * languages `environments` select, every environment its namespace covers
 * by default, loaded once per config context. Given `environments`, the
 * environment's `omitRoles` must name defaults of its whole namespace, and drops
 * only those of `environments`.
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
  const key = [environment, ...toSorted(covered)].join("\0");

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
