import { filter } from "@auaust/toolkit/array";
import { split, startsWith, trim } from "@auaust/toolkit/string";

import type { Filesystem } from "#foundation/filesystem";
import type { File, Globs } from "#types";

export async function readIgnorePatterns(
  filesystem: Filesystem,
  file: File,
): Promise<Globs> {
  const content = await filesystem.read(file);

  return (
    filter(split(content, /\r?\n/u), (line) => {
      return trim(line) !== "" && !startsWith(line, "#");
    }) ?? []
  );
}
