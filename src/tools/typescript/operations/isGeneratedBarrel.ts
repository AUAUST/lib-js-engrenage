import { barrelHeader } from "#tools/typescript/constants.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { File } from "#types/File.ts";

export async function isGeneratedBarrel(
  filesystem: Filesystem,
  file: File,
): Promise<boolean> {
  const content = await filesystem.read(file);

  return content?.startsWith(barrelHeader) === true;
}
