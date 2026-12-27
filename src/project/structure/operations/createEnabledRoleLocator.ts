import { renderOptionPath, type OptionPath } from "@auaust/nexus/options";
import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { listEnabledRolePaths } from "#batiment/structure";
import { getOptionKey } from "#foundation/options";
import { locateSource, type ConfigResolver } from "#project/config";
import type { NamespaceDeclaration } from "#batiment/scopes";

/**
 * Creates the function naming the source of the roles a namespace of `structure`
 * enables, given the path of the option listing them, under the input of `key`.
 */
export async function createEnabledRoleLocator(
  config: ConfigResolver,
  key: string,
  { root, structure }: { root: OptionPath; structure: NamespaceDeclaration },
): Promise<(path: OptionPath) => string> {
  const sources = new Map(
    await awaitAll(
      map(listEnabledRolePaths({ root, structure }), async (path) => {
        return [
          getOptionKey(path),
          await locateSource(config, key, path),
        ] as const;
      }),
    ),
  );

  return (path) => {
    const source = sources.get(getOptionKey(path));

    if (source === undefined) {
      throw new Error(`No source read for ${renderOptionPath(path)}`);
    }

    return source;
  };
}
