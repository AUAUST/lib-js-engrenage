import { filter, includes, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, entries, freeze } from "@auaust/toolkit/object";

import { reconcileEnvironmentDirs } from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import { createPackageAddressResolver } from "#batiment/typescript";
import {
  listEnvironmentEntries,
  listNamespacePlacements,
  readEnvironmentOptions,
  readIgnoredGlobs,
  readScopeNamespaces,
  type ContributedEnvironmentEntry,
} from "#project/environments";
import { readNamespaceDeclarations } from "#project/structure/operations/readNamespaceDeclarations.ts";
import { readOptionSource } from "#project/structure/operations/readOptionSource.ts";
import { readRegisteredPlacements } from "#project/structure/operations/readRegisteredPlacements.ts";
import { readRegistrations } from "#project/structure/operations/readRegistrations.ts";
import { readStatement } from "#project/structure/operations/readStatement.ts";
import type {
  ContextPort,
  MatchedWorkspace,
  NamespacePlacement,
  RootFacts,
  ScopeDeclarations,
  ScopeRegistry,
  WorkspaceExpectation,
} from "#batiment/context";
import type { ConfigResolver } from "#project/config";
import type { Directory } from "#types";

/**
 * Places a contributed environment's namespace, its `files` only when it
 * covers its scope's root.
 */
async function readPlacement(
  config: ConfigResolver,
  { entry: { name, title } }: ContributedEnvironmentEntry,
  claims: ScopeRegistry["claims"],
): Promise<NamespacePlacement> {
  const { key, option } = await readEnvironmentOptions(config, name);

  const path = [name, "kind"];

  const coversRoot = includes(
    reconcileEnvironmentDirs(name, option.dirs, claims),
    rootScope,
  );

  return freeze({
    name,
    title,
    kind: freeze({
      value: option.kind ?? name,
      config: option.kind === undefined
        ? freeze({ key, path })
        : await readOptionSource(config, key, path),
    }),
    dirs: option.dirs,
    files: coversRoot ? (option.files ?? []) : [],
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
          return readStatement(
            config,
            {
              key: "workspaces.options",
              path: ["workspaces", "globs", glob, field],
            },
            option[field],
          );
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

async function readScopeRegistry(
  config: ConfigResolver,
): Promise<ScopeRegistry> {
  const [contributed, placements, claims, kinds, presets] = await awaitAll([
    listEnvironmentEntries(config),
    listNamespacePlacements(config),
    config.resolve("environments.claims"),
    config.resolve("namespaceKinds"),
    config.resolve("environmentPresets"),
  ]);

  return freeze({
    kinds,
    presets,
    namespaces: freeze([
      ...(await awaitAll(
        map(contributed, (environment) => {
          return readPlacement(config, environment, claims);
        }),
      )),
      ...(await readRegisteredPlacements(config, {
        contributed,
        placements,
        presets,
      })),
    ]),
    environments: await readRegistrations(config, contributed),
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
   * Declares only the active top-level namespaces of a structured kind.
   */
  async function scope(dir: Directory): Promise<ScopeDeclarations> {
    const scoped = await config.context.scope(dir);

    const [namespaces, { internals }] = await awaitAll([
      readScopeNamespaces(scoped),
      scoped.resolve("structure.options"),
    ]);

    const structured = filter(entries(namespaces), ([, { active, kind }]) => {
      return active && kind.structure !== undefined;
    });

    return freeze({
      addresses: createPackageAddressResolver({ internals }),
      namespaces: freeze(
        await awaitAll(
          map(structured, ([name]) => {
            return readNamespaceDeclarations(scoped, name);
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
