import { filter, find, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import {
  defined,
  entries,
  freeze,
  getOwn,
  keys,
  record,
} from "@auaust/toolkit/object";
import type { OptionOrigin, OptionPath } from "@auaust/nexus/options";

import {
  flattenStructure,
  listDeclaredOptionPaths,
  listKindConflictPaths,
} from "#batiment/structure";
import { createPackageAddressResolver } from "#batiment/typescript";
import { getOptionKey } from "#foundation/options";
import {
  listEnvironmentEntries,
  readEnvironmentOptions,
  readIgnoredGlobs,
  readScopeNamespaces,
  type ContributedEnvironmentEntry,
  type EnvironmentPresetEntry,
} from "#project/environments";
import { createEnabledRoleLocator } from "#project/structure/operations/createEnabledRoleLocator.ts";
import { readDirectoryRoles } from "#project/structure/operations/readDirectoryRoles.ts";
import { readEnvironmentRoles } from "#project/structure/operations/readEnvironmentRoles.ts";
import { readRegistrations } from "#project/structure/operations/readRegistrations.ts";
import { readStructureOption } from "#project/structure/operations/readStructureOption.ts";
import type {
  ContextPort,
  MatchedWorkspace,
  NamespaceDeclarations,
  NamespacePlacement,
  RootFacts,
  ScopeDeclarations,
  ScopeRegistry,
  WorkspaceExpectation,
} from "#batiment/context";
import type { OptionSource } from "#batiment/report";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

async function readPlacement(
  config: ConfigResolver,
  { entry: { name, title } }: ContributedEnvironmentEntry,
): Promise<NamespacePlacement> {
  const { key, option } = await readEnvironmentOptions(config, name);

  const path = [name, "kind"];

  return freeze({
    name,
    title,
    kind: freeze({
      value: option.kind ?? name,
      config: freeze({
        key,
        path,
        ...(option.kind === undefined
          ? {}
          : { origin: await config.origin(key, path) }),
      }),
    }),
    dirs: option.dirs,
    files: option.files ?? [],
  });
}

async function readWorkspaceExpectations(
  config: ConfigResolver,
): Promise<readonly WorkspaceExpectation[]> {
  const { globs } = await config.resolve("workspaces.options");

  return awaitAll(
    map(
      entries(globs),
      async ([glob, option]): Promise<WorkspaceExpectation> => {
        async function declare(
          field: "purpose" | "debt",
        ): Promise<WorkspaceExpectation[typeof field]> {
          const value = option[field];

          if (value === undefined) {
            return;
          }

          const path = ["workspaces", "globs", glob, field];

          return freeze({
            value,
            config: freeze({
              key: "workspaces.options",
              path,
              origin: await config.origin("workspaces.options", path),
            }),
          });
        }

        const [
          purpose,
          debt,
        ] = await awaitAll([declare("purpose"), declare("debt")]);

        return freeze(
          defined({
            glob,
            purpose,
            debt,
          }),
        );
      },
    ),
  );
}

async function readOrigins(
  config: ConfigResolver,
  key: string,
  paths: readonly OptionPath[],
): Promise<ReadonlyMap<string, OptionOrigin>> {
  const origins = await awaitAll(
    map(paths, async (path) => {
      return [getOptionKey(path), await config.origin(key, path)] as const;
    }),
  );

  return new Map(origins);
}

async function readNamespaceDeclarations(
  config: ConfigResolver,
  name: string,
  published: boolean,
): Promise<NamespaceDeclarations> {
  const key = `${name}.options`;

  const { option, layout } = await readStructureOption(config, name);

  if (!option.enabled) {
    return {
      name,
      key,
      option,
      layout,
      roles: undefined,
      directoryRoles: new Map(),
      declared: undefined,
      origins: new Map(),
    };
  }

  const root = [name, "structure"];

  const kindOrigins = await readOrigins(
    config,
    key,
    listKindConflictPaths({ root, structure: option.structure }),
  );

  const declared = flattenStructure({
    namespaceName: name,
    root,
    structure: option.structure,
    contract: await config.resolve("roles.contract"),
    published,
    origins: kindOrigins,
    locate: await createEnabledRoleLocator(config, key, {
      root,
      structure: option.structure,
    }),
  });

  const origins = layout?.nature === "derived"
    ? new Map<string, OptionOrigin>()
    : await readOrigins(
        config,
        key,
        listDeclaredOptionPaths({
          declared,
          optionPaths: declared.optionPaths,
        }),
      );

  return {
    name,
    key,
    option,
    layout,
    roles: await readEnvironmentRoles(config, name),
    directoryRoles: await readDirectoryRoles(config, name),
    declared,
    origins,
  };
}

async function readStatement<Value>(
  config: ConfigResolver,
  name: string,
  field: string,
  value: Value | undefined,
): Promise<
  { readonly value: Value; readonly config: OptionSource } | undefined
> {
  if (value === undefined) {
    return;
  }

  const path = ["environments", name, field];

  return freeze({
    value,
    config: freeze({
      key: "environments",
      path,
      origin: await config.origin("environments", path),
    }),
  });
}

async function readContributedStatements(
  config: ConfigResolver,
  name: string,
  contributed: object,
): Promise<NamespacePlacement["contributed"]> {
  const statements = await awaitAll(
    map(entries(contributed), async ([field, value]: [string, unknown]) => {
      return [field, await readStatement(config, name, field, value)] as const;
    }),
  );

  return freeze(defined(record(statements)));
}

// @debt placing a namespace per registration of a preset naming a namespace kind is a model rule batiment's discovery could own, with the preset's `namespace` field on batiment's `EnvironmentPreset`
/**
 * Places a top-level namespace for each `environments` registration that no
 * contributed environment names, of the namespace kind its preset names.
 *
 * @throws When a registration describes a namespace but places none.
 */
async function readRegisteredPlacements(
  config: ConfigResolver,
  entries: readonly ContributedEnvironmentEntry[],
  presets: readonly EnvironmentPresetEntry[],
): Promise<readonly NamespacePlacement[]> {
  const registrations = await config.resolve("environments");

  const contributed = new Set(map(entries, ({ entry }) => entry.name));

  const placements = await awaitAll(
    map(registrations, async (registration) => {
      const { name, purpose, debt, contributed: fields = {} } = registration;

      const kind = find(presets, (preset) => {
        return preset.name === registration.preset;
      })?.namespace;

      if (contributed.has(name) || kind === undefined) {
        const stated = keys({ ...defined({ purpose, debt }), ...fields });

        if (stated.length > 0) {
          throw new Error(
            `environments.${name} sets ${join(stated, ", ")} for a top-level namespace, which it places none of: its preset "${registration.preset}" names no namespace kind or an environment named ${name} is contributed`,
          );
        }

        return;
      }

      const path = ["environments", name, "preset"];

      return freeze(
        defined({
          name,
          kind: freeze({
            value: kind,
            config: freeze({
              key: "environments",
              path,
              origin: await config.origin("environments", path),
            }),
          }),
          dirs: registration.dirs,
          files: registration.files,
          purpose: await readStatement(config, name, "purpose", purpose),
          debt: await readStatement(config, name, "debt", debt),
          contributed: await readContributedStatements(config, name, fields),
        }),
      );
    }),
  );

  return freeze(filter(placements, (placement) => placement !== undefined));
}

async function readScopeRegistry(
  config: ConfigResolver,
): Promise<ScopeRegistry> {
  const [entries, claims, kinds, presets] = await awaitAll([
    listEnvironmentEntries(config),
    config.resolve("environments.claims"),
    config.resolve("namespaceKinds"),
    config.resolve("environmentPresets"),
  ]);

  return freeze({
    kinds,
    presets,
    namespaces: freeze([
      ...(await awaitAll(
        map(entries, (contributed) => readPlacement(config, contributed)),
      )),
      ...(await readRegisteredPlacements(config, entries, presets)),
    ]),
    environments: await readRegistrations(config, entries),
    claims,
  });
}

/**
 * Answers the context port from the config: root facts from the raw options
 * keys, noting those a metafile may override, and each scope's registry and
 * declarations from its own config.
 */
export function createResolverContext(config: ConfigResolver): ContextPort {
  async function root(): Promise<RootFacts> {
    const [
      ignored,
      registry,
      workspaces,
      { extra },
      structureContract,
    ] = await awaitAll([
      readIgnoredGlobs(config),
      readScopeRegistry(config),
      readWorkspaceExpectations(config),
      config.resolve("workspaces.options"),
      config.resolve("structure.contract"),
    ]);

    return freeze({
      ...registry,
      ignored: freeze(ignored),
      workspaces: freeze(workspaces),
      extraWorkspaces: extra,
      languages: config.context.languages,
      structureContract,
    });
  }

  async function registry(workspace: MatchedWorkspace): Promise<ScopeRegistry> {
    return readScopeRegistry(await config.context.workspace(workspace));
  }

  /**
   * Declares only the active top-level namespaces named after an
   * environment entry.
   */
  async function scope(dir: Directory): Promise<ScopeDeclarations> {
    const scoped = await config.context.scope(dir);

    const [entries, namespaces, { internals }, { published }] = await awaitAll([
      listEnvironmentEntries(scoped),
      readScopeNamespaces(scoped),
      scoped.resolve("structure.options"),
      scoped.resolve("traits"),
    ]);

    const structured = filter(entries, ({ entry }) => {
      const discovered = getOwn(namespaces, entry.name);

      return (
        discovered?.active === true && discovered.kind.structure !== undefined
      );
    });

    return freeze({
      addresses: createPackageAddressResolver({ internals }),
      namespaces: freeze(
        await awaitAll(
          map(structured, ({ entry }) => {
            return readNamespaceDeclarations(scoped, entry.name, published);
          }),
        ),
      ),
    });
  }

  return {
    root,
    registry,
    scope,
  };
}
