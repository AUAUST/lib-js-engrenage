import { startsWith } from "@auaust/toolkit/string";

import { barrelHeader } from "#tools/typescript/constants";
import type { Filesystem } from "#foundation/filesystem";
import type { File } from "#types";

export async function isGeneratedBarrel(
  filesystem: Filesystem,
  file: File,
): Promise<boolean> {
  const content = await filesystem.read(file);

  return startsWith(content, barrelHeader) === true;
}
