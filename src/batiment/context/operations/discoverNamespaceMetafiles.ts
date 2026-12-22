import { posix } from "node:path";

import { defined, freeze } from "@auaust/toolkit/object";

import { readMetafile } from "#batiment/context/operations/readMetafile.ts";
import { filesIn, type ReadableFilesystem } from "#batiment/files";
import {
  namespaceMetadataSchema,
  type DiscoveredNamespace,
} from "#batiment/scopes";
import { namespaceMetadataFile } from "#batiment/scopes/constants";
import type { StructureDiagnostic } from "#batiment/report";
import type { Directories, File, Globs } from "#types";

async function readNamespace(
  filesystem: ReadableFilesystem,
  file: File,
): Promise<DiscoveredNamespace | StructureDiagnostic> {
  const read = await readMetafile(filesystem, file, namespaceMetadataSchema);

  if ("diagnostic" in read) {
    return read.diagnostic;
  }

  const { kind, imports, purpose, debt } = read.metadata;

  return freeze({
    dir: posix.dirname(file),
    file,
    ...defined({ kind }),
    ...(imports === undefined ? {} : { imports: freeze(imports) }),
    ...defined({ purpose, debt }),
  });
}

/**
 * Discovers the `.namespace.json` metafiles of the top-level namespaces
 * placed on `dirs`.
 */
export async function discoverNamespaceMetafiles({
  filesystem,
  ignored,
  dirs,
}: {
  filesystem: ReadableFilesystem;
  ignored: Globs;
  dirs: Directories;
}): Promise<{
  readonly namespaces: readonly DiscoveredNamespace[];
  readonly diagnostics: readonly StructureDiagnostic[];
}> {
  const files = await filesystem.glob(filesIn(dirs, namespaceMetadataFile), {
    exclude: [...ignored, "**/node_modules"],
  });

  const namespaces: DiscoveredNamespace[] = [];
  const diagnostics: StructureDiagnostic[] = [];

  for (const result of await Promise.all(
    files.map((file) => readNamespace(filesystem, file)),
  )) {
    if ("code" in result) {
      diagnostics.push(result);
    } else {
      namespaces.push(result);
    }
  }

  return freeze({
    namespaces: freeze(namespaces),
    diagnostics: freeze(diagnostics),
  });
}
