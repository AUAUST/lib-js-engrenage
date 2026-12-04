import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { File } from "#types/File.ts";
import type { Globs } from "#types/Globs.ts";

export async function readIgnorePatterns(
  filesystem: Filesystem,
  file: File,
): Promise<Globs> {
  const content = await filesystem.read(file);

  return (
    content?.split(/\r?\n/u).filter((line) => {
      return line.trim() !== "" && !line.startsWith("#");
    }) ?? []
  );
}
