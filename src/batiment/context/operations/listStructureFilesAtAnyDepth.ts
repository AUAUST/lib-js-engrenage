import { posix } from "node:path";

import { map, sort } from "@auaust/toolkit/array";

import { toPosixPath, type ReadableFilesystem } from "#batiment/files";
import type { Directory } from "#types";

export async function listStructureFilesAtAnyDepth(
  filesystem: ReadableFilesystem,
  directory: Directory,
): Promise<string[]> {
  // @debt counts the files of another environment's placement nested in the role directory, which the structure walk stops at
  const files = await filesystem.list(directory);

  return sort(
    map(files, (file) => posix.relative(toPosixPath(directory), file)),
  );
}
