import { isNonEmptyArray } from "@auaust/toolkit/array";

import type { Filesystem } from "#foundation/filesystem/index.ts";

export async function hasConfigFile(
  filesystem: Filesystem,
  tool: string,
): Promise<boolean> {
  const files = await filesystem.glob(`${tool}.config.*`);

  return isNonEmptyArray(files);
}
