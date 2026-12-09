import { flatMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { ConfigResolver } from "#project/config";
import type { Globs } from "#types";

/**
 * Lists the globs, from the project root, of the files of every scope's active
 * top-level namespaces whose kind is of level `foreign`.
 */
export async function listForeignNamespaceGlobs(
  config: ConfigResolver,
): Promise<Globs> {
  const context = await config.resolve("structure.context");

  const { namespaces } = await context.discover();

  const discovered = flatMap(values(namespaces), (scope) => {
    return values(scope ?? {});
  });

  return flatMap(discovered, (namespace) => {
    if (!namespace?.active || namespace.kind.level !== "foreign") {
      return [];
    }

    return [
      ...namespace.dirs.map((dir) => {
        return `${dir}/**`;
      }),
      ...namespace.rootFiles,
    ];
  });
}
