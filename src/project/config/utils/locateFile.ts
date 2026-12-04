import { resolveWithin, type Filesystem } from "#foundation/filesystem";
import type { Directory, File } from "#types";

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
