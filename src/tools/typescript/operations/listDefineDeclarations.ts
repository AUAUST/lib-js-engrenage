import { listScopeConfigs } from "#project/workspaces/index.ts";
import { resolveSourceDeclarationsFile } from "#tools/typescript/operations/resolveSourceDeclarationsFile.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { DefineDeclarations } from "#tools/typescript/types/DefineDeclarations.ts";

/**
 * The `src` declarations file of each scope typing its defined globals, with the
 * scope's config resolving them.
 */
export async function listDefineDeclarations(
  config: ConfigResolver,
): Promise<readonly DefineDeclarations[]> {
  const scopes = await listScopeConfigs(config);

  const declarations = await Promise.all(
    scopes.map(async (scoped): Promise<readonly DefineDeclarations[]> => {
      const { types } = await scoped.resolve("define");

      const file = types
        ? await resolveSourceDeclarationsFile(scoped)
        : undefined;

      return file === undefined ? [] : [{ file, config: scoped }];
    }),
  );

  return declarations.flat();
}
