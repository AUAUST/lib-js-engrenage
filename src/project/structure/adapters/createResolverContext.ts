import { defined, entries, freeze, getOwn } from "@auaust/toolkit/object";

import {
  flattenStructure,
  listDeclaredOptionPaths,
  listKindConflictPaths,
} from "#batiment/structure";
import {
  listEnvironmentEntries,
  readEnvironmentOptions,
  readScopeNamespaces,
  type ContributedEnvironmentEntry,
  type EnvironmentPresetEntry,
} from "#project/environments";
import { readDirectoryRoles } from "#project/structure/operations/readDirectoryRoles.ts";
import { readEnvironmentRoles } from "#project/structure/operations/readEnvironmentRoles.ts";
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
import type { EnvironmentRegistration } from "#batiment/environments";
import type { OptionSource } from "#batiment/report";
import type { ValueOrigin } from "#foundation/options";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

async function readPlacement(
  config: ConfigResolver,
  { entry: { name, title } }: ContributedEnvironmentEntry,
): Promise<NamespacePlacement> {
  const { key, option } = await readEnvironmentOptions(config, name);

  const path = `${name}.kind`;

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

/**
 * Finds the option the registration's `dirs` come from: its `environments` entry
 * when a layer sets it, else a built-in's options.
 */
async function readDirsSource(
  config: ConfigResolver,
  name: string,
  builtIn: boolean,
): Promise<OptionSource> {
  const path = `environments.${name}.dirs`;

  const origin = await config.origin("environments", path);

  if (origin.layer !== "declaration" || !builtIn) {
    return freeze({
      key: "environments",
      path,
      origin,
    });
  }

  const { key } = await readEnvironmentOptions(config, name);

  const option = `${name}.dirs`;

  return freeze({
    key,
    path: option,
    origin: await config.origin(key, option),
  });
}

async function readRegistrations(
  config: ConfigResolver,
  entries: readonly ContributedEnvironmentEntry[],
): Promise<readonly EnvironmentRegistration[]> {
  const registrations = await config.resolve("environments");

  const builtIns = new Set(entries.map(({ entry }) => entry.name));

  return freeze(
    await Promise.all(
      registrations.map(async (registration) => {
        const { name } = registration;

        return freeze({
          ...registration,
          dirsSource: await readDirsSource(config, name, builtIns.has(name)),
        });
      }),
    ),
  );
}

async function readWorkspaceExpectations(
  config: ConfigResolver,
): Promise<readonly WorkspaceExpectation[]> {
  const { globs } = await config.resolve("workspaces.options");

  return Promise.all(
    entries(globs).map(
      async ([glob, option]): Promise<WorkspaceExpectation> => {
        async function declare(
          field: "purpose" | "debt",
        ): Promise<WorkspaceExpectation[typeof field]> {
          const value = option[field];

          if (value === undefined) {
            return;
          }

          const path = `workspaces.globs.${glob}.${field}`;

          return freeze({
            value,
            config: freeze({
              key: "workspaces.options",
              path,
              // @debt the origin path splits on dots, so a glob holding one resolves another path's origin
              origin: await config.origin("workspaces.options", path),
            }),
          });
        }

        const [
          purpose,
          debt,
        ] = await Promise.all([declare("purpose"), declare("debt")]);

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
  paths: readonly string[],
): Promise<ReadonlyMap<string, ValueOrigin>> {
  const unique = [...new Set(paths)];

  const origins = await Promise.all(
    unique.map(async (path) => {
      return [path, await config.origin(key, path)] as const;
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

  const root = `${name}.structure`;

  const kindOrigins = await readOrigins(
    config,
    key,
    listKindConflictPaths({ root, structure: option.structure }),
  );

  const declared = flattenStructure({
    namespaceName: name,
    root,
    structure: option.structure,
    published,
    origins: kindOrigins,
  });

  const origins = layout?.nature === "derived"
    ? new Map<string, ValueOrigin>()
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

async function readStatement(
  config: ConfigResolver,
  name: string,
  field: "purpose" | "debt",
  value: string | undefined,
): Promise<NamespacePlacement[typeof field]> {
  if (value === undefined) {
    return;
  }

  const path = `environments.${name}.${field}`;

  return freeze({
    value,
    config: freeze({
      key: "environments",
      path,
      origin: await config.origin("environments", path),
    }),
  });
}

// @debt placing a namespace per registration of a preset naming a namespace kind is a model rule batiment's discovery could own, with the preset's `namespace` field on batiment's `EnvironmentPreset`
/**
 * Places a top-level namespace for each `environments` registration that no
 * contributed environment names, of the namespace kind its preset names.
 *
 * @throws When a registration states a purpose or debt but places no namespace.
 */
async function readRegisteredPlacements(
  config: ConfigResolver,
  entries: readonly ContributedEnvironmentEntry[],
  presets: readonly EnvironmentPresetEntry[],
): Promise<readonly NamespacePlacement[]> {
  const registrations = await config.resolve("environments");

  const contributed = new Set(entries.map(({ entry }) => entry.name));

  const placements = await Promise.all(
    registrations.map(async (registration) => {
      const { name, purpose, debt } = registration;

      const kind = presets.find((preset) => {
        return preset.name === registration.preset;
      })?.namespace;

      if (contributed.has(name) || kind === undefined) {
        if (purpose !== undefined || debt !== undefined) {
          throw new Error(
            `environments.${name} states the purpose or debt of a top-level namespace, which it places none of: its preset "${registration.preset}" names no namespace kind or an environment named ${name} is contributed`,
          );
        }

        return;
      }

      const path = `environments.${name}.preset`;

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
        }),
      );
    }),
  );

  return freeze(placements.filter((placement) => placement !== undefined));
}

async function readScopeRegistry(
  config: ConfigResolver,
): Promise<ScopeRegistry> {
  const [entries, claims, kinds, presets] = await Promise.all([
    listEnvironmentEntries(config),
    config.resolve("environments.claims"),
    config.resolve("namespaceKinds"),
    config.resolve("environmentPresets"),
  ]);

  return freeze({
    kinds,
    presets,
    namespaces: freeze([
      ...(await Promise.all(
        entries.map((contributed) => readPlacement(config, contributed)),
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
    const [repository, registry, workspaces, { extra }] = await Promise.all([
      config.resolve("git"),
      readScopeRegistry(config),
      readWorkspaceExpectations(config),
      config.resolve("workspaces.options"),
    ]);

    return freeze({
      ...registry,
      ignored: await repository.ignored,
      workspaces: freeze(workspaces),
      extraWorkspaces: extra,
      languages: config.context.languages,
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

    const [
      entries,
      namespaces,
      { internals },
      { published },
    ] = await Promise.all([
      listEnvironmentEntries(scoped),
      readScopeNamespaces(scoped),
      scoped.resolve("structure.options"),
      scoped.resolve("traits"),
    ]);

    const structured = entries.filter(({ entry }) => {
      const discovered = getOwn(namespaces, entry.name);

      return (
        discovered?.active === true && discovered.kind.structure !== undefined
      );
    });

    return freeze({
      internals,
      namespaces: freeze(
        await Promise.all(
          structured.map(({ entry }) => {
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
