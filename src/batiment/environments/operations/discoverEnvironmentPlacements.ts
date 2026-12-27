import { Minimatch } from "minimatch";

import { renderOptionPath } from "@auaust/nexus/options";
import { filter, flat, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { freeze, getOwn, record } from "@auaust/toolkit/object";

import { findDirectories, type ReadableFilesystem } from "#batiment/files";
import { createScopeFinder } from "#batiment/scopes";
import type {
  DiscoveredEnvironment,
  EnvironmentPlacements,
  RegisteredEnvironment,
} from "#batiment/environments/types";
import type { StructureDiagnostic } from "#batiment/report";
import type { Directories, Directory, File, Globs } from "#types";

async function expandDirectories(
  dirs: Directories,
  patterns: Directories,
  ignored: Globs,
  filesystem: ReadableFilesystem,
): Promise<readonly { readonly dir: Directory; readonly pattern: string }[]> {
  const expanded = await awaitAll(
    map(dirs, async (dir, index) => {
      const pattern = patterns[index] ?? dir;

      if (!new Minimatch(dir).hasMagic()) {
        return [{ dir, pattern }];
      }

      const matched = await filesystem.glob(dir, { exclude: ignored });

      const found = await findDirectories(filesystem, matched);

      return map(found, (each) => {
        return { dir: each, pattern };
      });
    }),
  );

  return flat(expanded);
}

interface PlacedDirectory {
  readonly registration: RegisteredEnvironment["registration"];
  readonly pattern: string;
}

function createConflict(
  rank: "directory" | "file",
  path: string,
  kept: string,
  dropped: string,
): StructureDiagnostic {
  return freeze({
    severity: "error",
    code: "environment-placement-conflict",
    message: `The ${rank} ${path} is placed with both the ${kept} and the ${dropped} environments: ${kept} is kept; place one environment on it`,
    ...(rank === "directory" ? { path } : {}),
    files: freeze(rank === "file" ? [path] : []),
  });
}

function placeMetafiles({
  metafiles,
  registered,
  findScope,
  dirs,
  sources,
  diagnostics,
}: {
  metafiles: readonly DiscoveredEnvironment[];
  registered: readonly RegisteredEnvironment[];
  findScope(path: string): Directory;
  dirs: Map<Directory, string>;
  sources: ReadonlyMap<Directory, PlacedDirectory>;
  diagnostics: StructureDiagnostic[];
}): void {
  for (const { dir, file, environment } of metafiles) {
    const scope = findScope(dir);

    const known = some(registered, (candidate) => {
      return (
        candidate.scope === scope && candidate.registration.name === environment
      );
    });

    if (!known) {
      diagnostics.push(
        freeze({
          severity: "error",
          code: "unknown-environment",
          message: `${file} names the environment "${environment}", which no registration of its scope holds; ignoring it`,
          path: dir,
          files: freeze([file]),
        }),
      );

      continue;
    }

    const placed = sources.get(dir);
    const option = placed?.registration.dirsSource;

    const origin = getOwn(
      placed?.registration.dirOrigins ?? {},
      placed?.pattern ?? dir,
    );

    if (option !== undefined && origin?.kind === "statement") {
      const config = freeze({ ...option, origin });

      diagnostics.push(
        freeze({
          severity: "error",
          code: "config-metafile-conflict",
          message: `${dir} is placed by both ${renderOptionPath(config.path)} and ${file}; keeping the placement of ${file}`,
          path: dir,
          files: freeze([file]),
          config,
        }),
      );
    }

    dirs.set(dir, environment);
  }
}

/**
 * Places each registered environment on the directories and files it matches
 * within its scope, `scopes` being the workspace directories. A clash keeps the
 * first registered, reporting an error; an `.environment.json` replaces the
 * config's placement, reporting an error when the config input sets it.
 */
export async function discoverEnvironmentPlacements({
  registered,
  scopes,
  metafiles,
  ignored,
  filesystem,
}: {
  registered: readonly RegisteredEnvironment[];
  scopes: Directories;
  metafiles: readonly DiscoveredEnvironment[];
  ignored: Globs;
  filesystem: ReadableFilesystem;
}): Promise<{
  readonly placements: EnvironmentPlacements;
  readonly diagnostics: readonly StructureDiagnostic[];
}> {
  const findScope = createScopeFinder(scopes);

  const expanded = await awaitAll(
    map(registered, async ({ scope, dirs, registration }) => {
      const matched = await expandDirectories(
        dirs,
        registration.dirs,
        ignored,
        filesystem,
      );

      return filter(matched, ({ dir }) => findScope(dir) === scope);
    }),
  );

  const globbed = await awaitAll(
    map(registered, async ({ scope, files }) => {
      const matched = files.length === 0
        ? []
        : await filesystem.glob(files, { exclude: ignored });

      return filter(matched, (file) => findScope(file) === scope);
    }),
  );

  const dirs = new Map<Directory, string>();
  const sources = new Map<Directory, PlacedDirectory>();
  const files = new Map<File, string>();
  const diagnostics: StructureDiagnostic[] = [];

  for (const [index, environment] of registered.entries()) {
    const { name } = environment.registration;

    for (const { dir, pattern } of expanded[index] ?? []) {
      const kept = dirs.get(dir);

      if (kept === undefined) {
        dirs.set(dir, name);

        sources.set(dir, { registration: environment.registration, pattern });
      } else if (kept !== name) {
        diagnostics.push(createConflict("directory", dir, kept, name));
      }
    }

    for (const file of globbed[index] ?? []) {
      const kept = files.get(file);

      if (kept === undefined) {
        files.set(file, name);
      } else if (kept !== name) {
        diagnostics.push(createConflict("file", file, kept, name));
      }
    }
  }

  placeMetafiles({
    metafiles,
    registered,
    findScope,
    dirs,
    sources,
    diagnostics,
  });

  return freeze({
    placements: freeze({
      dirs: freeze(record([...dirs])),
      files: freeze(record([...files])),
    }),
    diagnostics: freeze(diagnostics),
  });
}
