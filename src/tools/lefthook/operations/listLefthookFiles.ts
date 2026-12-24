import { lefthookFile, rootLefthookFile } from "#tools/lefthook/constants";
import type { Filesystem } from "#foundation/filesystem";
import type { File } from "#types";

export async function listLefthookFiles(
  filesystem: Filesystem,
): Promise<File[]> {
  const files: File[] = [];

  for (const file of [rootLefthookFile, lefthookFile]) {
    if (await filesystem.exists(file)) {
      files.push(file);
    }
  }

  return files;
}
