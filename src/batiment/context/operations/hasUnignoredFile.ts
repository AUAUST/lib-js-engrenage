import { isNonEmptyArray } from "@auaust/toolkit/array";

import type { ReadableFilesystem } from "#batiment/files";
import type { Directories, Globs } from "#types";

export async function hasUnignoredFile({
  filesystem,
  ignored,
  dirs,
  files,
}: {
  filesystem: ReadableFilesystem;
  ignored: Globs;
  dirs: Directories;
  files: Globs;
}): Promise<boolean> {
  if (dirs.length === 0 && files.length === 0) {
    return false;
  }

  const skip = [
    ...ignored,
    ...ignored
      .filter((glob) => glob.endsWith("/**"))
      .map((glob) => glob.slice(0, -"/**".length)),
  ];

  for (const directory of dirs) {
    if (await filesystem.hasFile(directory, { skip })) {
      return true;
    }
  }

  return (
    files.length > 0 &&
    isNonEmptyArray(await filesystem.glob(files, { exclude: ignored }))
  );
}
