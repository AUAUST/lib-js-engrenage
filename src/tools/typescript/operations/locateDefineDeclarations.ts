import {
  relativeToScope,
  type ConfigResolver,
  type FileLocation,
} from "#project/config/index.ts";
import { resolveSourceDeclarationsFile } from "#tools/typescript/operations/resolveSourceDeclarationsFile.ts";

/**
 * The scope's `src` declarations file, relative to the scope, while its defined
 * globals are typed.
 */
export async function locateDefineDeclarations(
  config: ConfigResolver,
): Promise<FileLocation | undefined> {
  const { types } = await config.resolve("define");

  const file = types ? await resolveSourceDeclarationsFile(config) : undefined;

  return file === undefined
    ? undefined
    : { file: relativeToScope(config.context, file) };
}
