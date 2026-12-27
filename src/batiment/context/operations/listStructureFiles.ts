import { posix } from "node:path";

import { map } from "@auaust/toolkit/array";

import type { ReadableFilesystem } from "#batiment/files";
import type { Directory } from "#types";

export async function listStructureFiles(
  filesystem: ReadableFilesystem,
  directory: Directory,
): Promise<string[]> {
  const files = await filesystem.list(directory, {
    recursive: false,
  });

  return map(files, (file) => posix.basename(file));
}
