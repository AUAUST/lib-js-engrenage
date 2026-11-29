import { listDefineDeclarations } from "#tools/typescript/operations/listDefineDeclarations";
import type { LoadedConfig } from "#project/config/index";
import type { File } from "#types/File";

/**
 * The `src` declarations file of each scope the `@define` directive fills, while
 * the scope's defined globals are typed.
 */
export async function listDefineFiles(
  config: LoadedConfig,
): Promise<readonly File[]> {
  const declarations = await listDefineDeclarations(config);

  return declarations.map(({ file }) => file);
}
