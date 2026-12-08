import { findFileExtension } from "#batiment/languages";
import { getAliasTarget } from "#project/structure/utils/getAliasTarget.ts";
import type { Alias } from "#batiment/structure";
import type { LanguageExtensions } from "#project/environments";
import type { Directory, File } from "#types";

export function createFileAlias(
  scope: Directory,
  path: File,
  {
    key,
    label,
    extensionsOf,
  }: {
    key: string;
    label: string;
    extensionsOf: LanguageExtensions;
  },
): Alias[] {
  const found = findFileExtension(path, extensionsOf(path));

  return found === undefined
    ? []
    : [
        {
          key: `#${key.slice(0, -found.length)}`,
          target: getAliasTarget(scope, path),
          source: `${label} ${path}`,
          path,
        },
      ];
}
