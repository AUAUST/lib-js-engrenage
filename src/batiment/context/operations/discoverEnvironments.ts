import { Minimatch } from "minimatch";

import { renderOptionPath } from "@auaust/nexus/options";
import { filter, find, flat, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, keys } from "@auaust/toolkit/object";

import { hasUnignoredFile } from "#batiment/context/operations/hasUnignoredFile.ts";
import {
  discoverEnvironmentPlacements,
  listEnvironmentInstances,
  listForeignPlacementGlobs,
  resolveRegisteredEnvironments,
  type DiscoveredEnvironment,
  type RegisteredEnvironment,
} from "#batiment/environments";
import { createScopeFinder, type DiscoveredWorkspace } from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import type {
  DiscoveredScope,
  EnvironmentDiscovery,
} from "#batiment/context/types";
import type { ReadableFilesystem } from "#batiment/files";
import type { StructureDiagnostic } from "#batiment/report";
import type { Globs } from "#types";

function assertOwnPlacements(
  registered: readonly RegisteredEnvironment[],
  workspaces: readonly DiscoveredWorkspace[],
): void {
  const findScope = createScopeFinder(map(workspaces, ({ dir }) => dir));

  for (const { scope, registration, dirs } of registered) {
    for (const dir of dirs) {
      if (new Minimatch(dir).hasMagic()) {
        continue;
      }

      const nested = find(workspaces, (workspace) => {
        return workspace.dir === findScope(dir) && workspace.dir !== scope;
      });

      if (nested !== undefined) {
        throw new Error(
          `The environment ${registration.name} of ${scope === rootScope ? "the root" : `the workspace ${scope}`} is placed on ${dir} by ${registration.dirsSource === undefined ? "its dirs" : renderOptionPath(registration.dirsSource.path)}, inside the workspace ${nested.dir}: register it in ${nested.file}`,
        );
      }
    }
  }
}

/**
 * Discovers the environments every scope registers, against its own presets:
 * their placements, each scope's kept within it, a `dirs` glob skipping its
 * matches inside nested workspaces, and the instances they form.
 *
 * @throws When a scope places an environment on a directory inside a
 * nested workspace.
 */
export async function discoverEnvironments({
  ignored,
  scopes,
  workspaces,
  metafiles,
  filesystem,
}: {
  ignored: Globs;
  scopes: readonly DiscoveredScope[];
  workspaces: readonly DiscoveredWorkspace[];
  metafiles: readonly DiscoveredEnvironment[];
  filesystem: ReadableFilesystem;
}): Promise<{
  readonly discovery: EnvironmentDiscovery;
  readonly diagnostics: readonly StructureDiagnostic[];
}> {
  const registered = flatMap(scopes, ({ dir, registry }) => {
    return resolveRegisteredEnvironments(
      registry.presets,
      registry.environments,
      dir,
    );
  });

  assertOwnPlacements(registered, workspaces);

  const { placements, diagnostics } = await discoverEnvironmentPlacements({
    registered,
    scopes: map(workspaces, ({ dir }) => dir),
    metafiles,
    ignored,
    filesystem,
  });

  const placed = await awaitAll(
    map(keys(placements.dirs), async (dir) => {
      const active = await hasUnignoredFile({
        filesystem,
        ignored: [...ignored, ...listForeignPlacementGlobs(placements, dir)],
        dirs: [dir],
        files: [],
      });

      return active ? [dir] : [];
    }),
  );

  const instances = listEnvironmentInstances(
    registered,
    placements,
    filter(
      map(scopes, ({ dir }) => dir),
      (dir) => dir !== rootScope,
    ),
    new Set(flat(placed)),
  );

  return {
    discovery: freeze({
      registered: freeze(registered),
      placements,
      instances,
    }),
    diagnostics,
  };
}
