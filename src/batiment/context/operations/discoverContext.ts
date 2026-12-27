import { renderOptionPath } from "@auaust/nexus/options";
import { filter, find, flatMap, includes, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, freeze, record } from "@auaust/toolkit/object";

import { discoverEnvironments } from "#batiment/context/operations/discoverEnvironments.ts";
import { discoverNamespace } from "#batiment/context/operations/discoverNamespace.ts";
import { discoverNamespaceMetafiles } from "#batiment/context/operations/discoverNamespaceMetafiles.ts";
import { discoverWorkspaces } from "#batiment/context/operations/discoverWorkspaces.ts";
import { resolveNamespaceImports } from "#batiment/context/operations/resolveNamespaceImports.ts";
import { describeUnstructuredNamespace } from "#batiment/context/utils/describeUnstructuredNamespace.ts";
import { findDirectories, type ReadableFilesystem } from "#batiment/files";
import {
  createScopeTree,
  getNamespaceId,
  resolveNamespaceKind,
  type DiscoveredWorkspace,
  type NamespaceKind,
} from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import type { ContextPort } from "#batiment/context/ports";
import type {
  ContextDiscovery,
  DiscoveredScope,
  ExpectedWorkspaces,
  NamespacePlacement,
  RootFacts,
} from "#batiment/context/types";
import type { StructureDiagnostic } from "#batiment/report";
import type { Directory, Glob, Globs } from "#types";

async function matchWorkspaces(
  filesystem: ReadableFilesystem,
  { workspaces }: RootFacts,
  discovered: readonly DiscoveredWorkspace[],
): Promise<readonly ExpectedWorkspaces[]> {
  const dirs = new Set(map(discovered, ({ dir }) => dir));

  const listed = await awaitAll(
    map(workspaces, async ({ glob }) => {
      return {
        glob,
        matched: await findDirectories(filesystem, await filesystem.glob(glob)),
      };
    }),
  );

  const claimed = new Map<Directory, Glob>();

  return freeze(
    map(listed, ({ glob, matched }) => {
      for (const dir of matched) {
        const other = claimed.get(dir);

        if (other !== undefined) {
          throw new Error(
            `The workspace ${dir} is matched by both workspaces.globs.${other} and workspaces.globs.${glob}: give each workspace one glob`,
          );
        }

        claimed.set(dir, glob);
      }

      return freeze({
        glob,
        dirs: freeze(filter(matched, (dir) => dirs.has(dir))),
        missing: freeze(filter(matched, (dir) => !dirs.has(dir))),
      });
    }),
  );
}

function resolveConfiguredKind(
  kinds: ReadonlyMap<string, NamespaceKind>,
  { name, kind }: NamespacePlacement,
): NamespaceKind {
  const resolved = kinds.get(kind.value);

  if (resolved === undefined) {
    throw new Error(
      `The top-level namespace ${name} names the namespace kind "${kind.value}" in ${renderOptionPath(kind.config.path)}, which no active extension contributes`,
    );
  }

  return resolved;
}

async function placeNamespaces({
  scope: { dir, registry },
  kinds,
  ignored,
  filesystem,
}: {
  scope: DiscoveredScope;
  kinds: ReadonlyMap<string, NamespaceKind>;
  ignored: Globs;
  filesystem: ReadableFilesystem;
}) {
  return awaitAll(
    map(registry.namespaces, async (placement) => {
      const { name, dirs, files } = placement;

      const discovery = await discoverNamespace({
        scope: dir,
        name,
        dirs,
        files,
        claims: registry.claims,
        ignored,
        filesystem,
      });

      return {
        placement,
        configured: resolveConfiguredKind(kinds, placement),
        discovery,
      };
    }),
  );
}

/**
 * Discovers the scopes and their top-level namespaces and environments: the
 * root's from `port.root()`, each workspace's from `port.registry()`, asked
 * once the workspace is found and matched. Under `extraWorkspaces` `report`, a
 * workspace no glob matches is a diagnostic instead.
 *
 * @throws When a scope places an environment on a directory inside a
 * nested workspace.
 */
export async function discoverContext(
  port: ContextPort,
  filesystem: ReadableFilesystem,
): Promise<ContextDiscovery> {
  const root = await port.root();

  const { ignored } = root;

  const discovered = await discoverWorkspaces({ filesystem, ignored });

  const expected = await matchWorkspaces(
    filesystem,
    root,
    discovered.workspaces,
  );

  const matched = map(discovered.workspaces, (workspace) => {
    const glob = find(expected, ({ dirs }) => {
      return includes(dirs, workspace.dir);
    })?.glob;

    return { workspace, glob };
  });

  // @debt discoverWorkspaces still counts an unmatched workspace's directory as a scope root when it refuses `.environment.json` metafiles there, though under `report` the directory is no scope
  const unmatched = root.extraWorkspaces === "report"
    ? filter(matched, ({ glob }) => glob === undefined)
    : [];

  const accepted = filter(matched, (entry) => !includes(unmatched, entry));

  const workspaces = await awaitAll(
    map(accepted, async ({ workspace, glob }) => {
      const registry = await port.registry(
        freeze({ ...workspace, ...defined({ glob }) }),
      );

      return {
        workspace,
        glob,
        registry,
      };
    }),
  );

  const scopes: readonly DiscoveredScope[] = [
    { dir: rootScope, registry: root },
    ...map(workspaces, ({ workspace: { dir }, registry }) => {
      return { dir, registry };
    }),
  ];

  const placed = await awaitAll(
    map(scopes, async (scope) => {
      const kinds = new Map(
        map(scope.registry.kinds, (kind) => [kind.name, kind] as const),
      );

      return {
        dir: scope.dir,
        kinds,
        namespaces: await placeNamespaces({
          scope,
          kinds,
          ignored,
          filesystem,
        }),
      };
    }),
  );

  const namespaceMetafiles = await discoverNamespaceMetafiles({
    filesystem,
    ignored,
    contract: root.structureContract.namespace,
    dirs: flatMap(placed, ({ namespaces }) => {
      return flatMap(namespaces, ({ discovery }) => discovery.dirs);
    }),
  });

  const environments = await discoverEnvironments({
    ignored,
    scopes,
    workspaces: map(accepted, ({ workspace }) => workspace),
    metafiles: discovered.environments,
    filesystem,
  });

  const diagnostics: StructureDiagnostic[] = [
    ...discovered.diagnostics,
    ...namespaceMetafiles.diagnostics,
    ...environments.diagnostics,
  ];

  const resolved = map(placed, ({ dir, kinds, namespaces }) => {
    return {
      dir,
      namespaces: map(namespaces, ({ placement, configured, discovery }) => {
        const metafiles = filter(namespaceMetafiles.namespaces, (metafile) => {
          return includes(discovery.dirs, metafile.dir);
        });

        const kind = resolveNamespaceKind({
          dir: discovery.dirs[0] ?? getNamespaceId(dir, placement.name),
          kinds,
          metafiles,
          diagnostics,
          declared: { kind: configured, config: placement.kind.config },
        });

        return {
          placement,
          discovery: freeze({ ...discovery, kind }),
          metafiles,
        };
      }),
    };
  });

  const active = map(resolved, ({ dir, namespaces }) => {
    const scope = map(namespaces, ({ placement, discovery }) => {
      return {
        name: placement.name,
        kind: discovery.kind,
        dirs: discovery.dirs,
      };
    });

    return map(
      filter(namespaces, ({ discovery }) => {
        return discovery.active;
      }),
      ({ placement, discovery, metafiles }) => {
        const statements = discovery.kind.structure === undefined
          ? describeUnstructuredNamespace({
              dir: discovery.dirs[0] ?? getNamespaceId(dir, placement.name),
              placement,
              metafiles,
              contract: root.structureContract.namespace,
              diagnostics,
            })
          : {};

        return {
          placement,
          namespace: {
            name: placement.name,
            kind: discovery.kind,
            dirs: discovery.dirs,
            ...resolveNamespaceImports({
              metafiles,
              scopeDir: dir,
              scope,
              diagnostics,
            }),
            ...statements,
          },
        };
      },
    );
  });

  const [rootNamespaces = [], ...workspaceNamespaces] = active;

  const tree = createScopeTree({
    namespaces: map(rootNamespaces, ({ placement, namespace }) => {
      return { ...namespace, ...defined({ title: placement.title }) };
    }),
    workspaces: map(
      workspaces,
      ({ workspace: { dir, file, purpose, debt }, glob }, index) => {
        const declared = find(root.workspaces, (workspace) => {
          return workspace.glob === glob;
        });

        return defined({
          dir,
          namespaces: map(
            workspaceNamespaces[index] ?? [],
            ({ namespace }) => namespace,
          ),
          metafile: defined({
            file,
            purpose,
            debt,
          }),
          declared,
        });
      },
    ),
    missing: flatMap(expected, ({ glob, missing }) => {
      return map(missing, (dir) => {
        return { dir, glob };
      });
    }),
    unmatched: map(unmatched, ({ workspace: { dir, file } }) => {
      return { dir, file };
    }),
  });

  return freeze({
    workspaces: freeze(map(workspaces, ({ workspace }) => workspace)),
    namespaces: freeze(
      record(
        map(resolved, ({ dir, namespaces }) => {
          return [
            dir,
            freeze(
              record(
                map(namespaces, ({ placement, discovery }) => {
                  return [placement.name, discovery] as const;
                }),
              ),
            ),
          ] as const;
        }),
      ),
    ),
    environments: environments.discovery,
    expected,
    tree: freeze({
      ...tree,
      diagnostics: freeze([...diagnostics, ...tree.diagnostics]),
    }),
    diagnostics: freeze(diagnostics),
    ignored,
    languages: root.languages,
    structureContract: root.structureContract,
  });
}
