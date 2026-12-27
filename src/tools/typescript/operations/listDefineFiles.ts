import { map } from "@auaust/toolkit/array";

import { listDefineDeclarations } from "#tools/typescript/operations/listDefineDeclarations.ts";
import type { LoadedConfig } from "#project/config";
import type { File } from "#types";

/**
 * The `src` declarations file of each scope the `@define` directive fills, while
 * the scope's defined globals are typed.
 */
export async function listDefineFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const declarations = await listDefineDeclarations(config);

  return map(declarations, ({ file }) => file);
}
