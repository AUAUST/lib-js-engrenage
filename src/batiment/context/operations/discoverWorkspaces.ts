import { posix } from "node:path";

import { looseObject } from "valibot";

import { filter, map, sort } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, freeze, keys, mapValues, omit } from "@auaust/toolkit/object";

import { readMetafile } from "#batiment/context/operations/readMetafile.ts";
import {
  environmentMetadataSchema,
  type DiscoveredEnvironment,
} from "#batiment/environments";
import { environmentMetadataFile } from "#batiment/environments/constants";
import {
  workspaceMetadataSchema,
  type DiscoveredWorkspace,
} from "#batiment/scopes";
import { rootScope, workspaceMetadataFile } from "#batiment/scopes/constants";
import { validate } from "#foundation/options";
import type { ReadableFilesystem } from "#batiment/files";
import type { StructureDiagnostic } from "#batiment/report";
import type { Directory, File, Globs } from "#types";

const fields = workspaceMetadataSchema.entries;

const metadataSchema = looseObject(mapValues(fields, ({ schema }) => schema));

async function readWorkspace(
  filesystem: ReadableFilesystem,
  file: File,
): Promise<DiscoveredWorkspace | StructureDiagnostic> {
  const read = await readMetafile(filesystem, file, (content) => {
    return validate(metadataSchema, content, file);
  });

  if ("diagnostic" in read) {
    return read.diagnostic;
  }

  const { metadata } = read;

  return freeze(
    defined({
      dir: posix.dirname(file),
      file,
      purpose: metadata.purpose,
      debt: metadata.debt,
      remainder: freeze(omit(metadata, ...keys(fields))),
    }),
  );
}

async function readEnvironment(
  filesystem: ReadableFilesystem,
  file: File,
  scopes: ReadonlySet<Directory>,
): Promise<DiscoveredEnvironment | StructureDiagnostic> {
  const dir = posix.dirname(file);

  if (scopes.has(dir)) {
    return freeze({
      severity: "error",
      code: "misplaced-environment-metafile",
      message: `${file} lies at a scope's root, which no metafile may place an environment on; ignoring it`,
      path: dir,
      files: freeze([file]),
    });
  }

  const read = await readMetafile(filesystem, file, (content) => {
    return validate(environmentMetadataSchema, content, file);
  });

  if ("diagnostic" in read) {
    return read.diagnostic;
  }

  return freeze({
    dir,
    file,
    environment: read.metadata.environment,
  });
}

/**
 * Discovers the workspaces and the `.environment.json` metafiles but those
 * at a scope's root.
 */
export async function discoverWorkspaces({
  filesystem,
  ignored,
}: {
  filesystem: ReadableFilesystem;
  ignored: Globs;
}): Promise<{
  readonly workspaces: readonly DiscoveredWorkspace[];
  readonly environments: readonly DiscoveredEnvironment[];
  readonly diagnostics: readonly StructureDiagnostic[];
}> {
  const files = await filesystem.glob(
    [`*/**/${workspaceMetadataFile}`, `**/${environmentMetadataFile}`],
    { exclude: ignored },
  );

  const read = await awaitAll(
    map(
      filter(files, (file) => {
        return posix.basename(file) === workspaceMetadataFile;
      }),
      (file) => {
        return readWorkspace(filesystem, file);
      },
    ),
  );

  const workspaces: DiscoveredWorkspace[] = [];
  const diagnostics: StructureDiagnostic[] = [];

  for (const result of read) {
    if ("code" in result) {
      diagnostics.push(result);
    } else {
      workspaces.push(result);
    }
  }

  const scopes = new Set([rootScope, ...map(workspaces, ({ dir }) => dir)]);

  const discovered = await awaitAll(
    map(
      filter(files, (file) => {
        return posix.basename(file) === environmentMetadataFile;
      }),
      (file) => {
        return readEnvironment(filesystem, file, scopes);
      },
    ),
  );

  const environments: DiscoveredEnvironment[] = [];

  for (const result of discovered) {
    if ("code" in result) {
      diagnostics.push(result);
    } else {
      environments.push(result);
    }
  }

  return freeze({
    workspaces: freeze(
      sort(workspaces, (left, right) => left.dir.localeCompare(right.dir)),
    ),
    environments: freeze(environments),
    diagnostics: freeze(diagnostics),
  });
}
