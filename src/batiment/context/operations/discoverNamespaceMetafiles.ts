import { posix } from "node:path";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { defined, freeze } from "@auaust/toolkit/object";

import { readMetafile } from "#batiment/context/operations/readMetafile.ts";
import { filesIn, type ReadableFilesystem } from "#batiment/files";
import { namespaceMetadataFile } from "#batiment/scopes/constants";
import type { StructureDiagnostic } from "#batiment/report";
import type { DiscoveredNamespace, StructureContract } from "#batiment/scopes";
import type { Directories, File, Globs } from "#types";

async function readNamespace(
  filesystem: ReadableFilesystem,
  file: File,
  contract: StructureContract["namespace"],
): Promise<DiscoveredNamespace | StructureDiagnostic> {
  const read = await readMetafile(filesystem, file, (content) => {
    return contract.resolveMetadata(content, file);
  });

  if ("diagnostic" in read) {
    return read.diagnostic;
  }

  const { declared, contributed } = read.metadata;
  const { kind, imports, purpose, debt } = declared;

  return freeze({
    dir: posix.dirname(file),
    file,
    ...defined({ kind }),
    ...(imports === undefined ? {} : { imports: freeze(imports) }),
    ...defined({ purpose, debt }),
    contributed,
  });
}

/**
 * Discovers the `.namespace.json` metafiles of the top-level namespaces placed
 * on `dirs`, resolved by `contract`.
 */
export async function discoverNamespaceMetafiles({
  filesystem,
  ignored,
  dirs,
  contract,
}: {
  filesystem: ReadableFilesystem;
  ignored: Globs;
  dirs: Directories;
  contract: StructureContract["namespace"];
}): Promise<{
  readonly namespaces: readonly DiscoveredNamespace[];
  readonly diagnostics: readonly StructureDiagnostic[];
}> {
  const files = await filesystem.glob(filesIn(dirs, namespaceMetadataFile), {
    exclude: ignored,
  });

  const namespaces: DiscoveredNamespace[] = [];
  const diagnostics: StructureDiagnostic[] = [];

  for (const result of await awaitAll(
    map(files, (file) => readNamespace(filesystem, file, contract)),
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
