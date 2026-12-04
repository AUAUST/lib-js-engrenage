import {
  resolveWithin,
  type Filesystem,
} from "#foundation/filesystem/index.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export async function locateFile(
  { root, filesystem }: { root: Directory; filesystem: Filesystem },
  file: File,
  configured: boolean,
): Promise<File | undefined> {
  if (!configured) {
    return (await filesystem.exists(file))
      ? resolveWithin(root, file)
      : undefined;
  }

  if (!(await filesystem.exists(file))) {
    throw new Error(`The configured ${file} does not exist in ${root}`);
  }

  return resolveWithin(root, file);
}
