import { endsWith } from "@auaust/toolkit/string";

import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import type { Alias, NamespaceStructure } from "#batiment/structure/types";
import type { Directory } from "#types";

const placeholder = "*";

/**
 * The text the shortest pattern alias of `directory` puts before its placeholder,
 * whatever syntax the alias's language gives it.
 */
function findPrefix(
  aliases: readonly Alias[],
  directory: Directory,
): string | undefined {
  let found: string | undefined;

  for (const { key, path } of aliases) {
    if (path !== directory || !endsWith(key, placeholder)) {
      continue;
    }

    const prefix = key.slice(0, -placeholder.length);

    if (found === undefined || prefix.length < found.length) {
      found = prefix;
    }
  }

  return found;
}

export function findStructureAliases(
  namespace: NamespaceStructure,
  aliases: readonly Alias[],
): Map<string, string> {
  const found = new Map<string, string>();

  for (const { node } of listNamespaceDirectories(namespace)) {
    for (const child of node.children) {
      const prefix = findPrefix(aliases, child.path);

      if (prefix === undefined) {
        continue;
      }

      found.set(child.path, `${prefix}…`);

      const nameStart = prefix.lastIndexOf(child.name);

      if (node.qualified === true && nameStart !== -1) {
        found.set(node.path, `${prefix.slice(0, nameStart)}…`);
      }
    }
  }

  return found;
}
