import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import { qualifyPath } from "#batiment/structure/utils/qualifyPath.ts";
import type { Alias, NamespaceStructure } from "#batiment/structure/types";

// @debt matches only the `#<name>/*` alias shape of the TypeScript binding, so another language's aliases get no tree label
export function findStructureAliases(
  namespace: NamespaceStructure,
  aliases: readonly Alias[],
): Map<string, string> {
  const found = new Map<string, string>();

  for (const { node } of listNamespaceDirectories(namespace)) {
    for (const child of node.children) {
      const address = qualifyPath(node, child.name);

      const alias = aliases.find(({ key, path }) => {
        return key === `#${address}/*` && path === child.path;
      });

      if (alias === undefined) {
        continue;
      }

      found.set(child.path, `#${address}/…`);

      if (node.qualified === true) {
        found.set(node.path, `#${node.name}/…`);
      }
    }
  }

  return found;
}
