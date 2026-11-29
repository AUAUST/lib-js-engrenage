import { posix } from "node:path";

import { resolveSourceDeclarationsFile } from "#tools/typescript/operations/resolveSourceDeclarationsFile";
import type { ConfigResolver, FileLocation } from "#project/config/index";

/**
 * The scope's `src` declarations file, relative to the scope, while its defined
 * globals are typed.
 */
export async function locateDefineDeclarations(
  config: ConfigResolver,
): Promise<FileLocation | undefined> {
  const { types } = await config.resolve("define");

  const file = types ? await resolveSourceDeclarationsFile(config) : undefined;

  // @debt the declarations file is project-root-relative, as environment dirs are, so the locator rebases it onto the scope
  return file === undefined
    ? undefined
    : { file: posix.relative(config.context.scopeDir, file) };
}
