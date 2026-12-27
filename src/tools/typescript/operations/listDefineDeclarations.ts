import { flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listScopeConfigs } from "#project/workspaces";
import { resolveSourceDeclarationsFile } from "#tools/typescript/operations/resolveSourceDeclarationsFile.ts";
import type { ConfigResolver } from "#project/config";
import type { DefineDeclarations } from "#tools/typescript/types";

/**
 * The `src` declarations file of each scope typing its defined globals, with the
 * scope's config resolving them.
 */
export async function listDefineDeclarations(
  config: ConfigResolver,
): Promise<readonly DefineDeclarations[]> {
  const scopes = await listScopeConfigs(config);

  const declarations = await awaitAll(
    map(scopes, async (scoped): Promise<readonly DefineDeclarations[]> => {
      const { types } = await scoped.resolve("define");

      const file = types
        ? await resolveSourceDeclarationsFile(scoped)
        : undefined;

      return file === undefined ? [] : [{ file, config: scoped }];
    }),
  );

  return flat(declarations);
}
