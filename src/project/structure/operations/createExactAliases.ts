import { join } from "node:path";

import { listFixedRoleFiles } from "#project/structure/operations/listFixedRoleFiles.ts";
import { listIndexDirectories } from "#project/structure/operations/listIndexDirectories.ts";
import { createFileAlias } from "#project/structure/utils/createFileAlias.ts";
import { getAliasTarget } from "#project/structure/utils/getAliasTarget.ts";
import type {
  Alias,
  NamespaceDirectory,
  NamespaceStructure,
} from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { LanguageExtensions, ModuleMatcher } from "#project/environments";
import type { Directory } from "#types";

export async function createExactAliases(
  filesystem: Filesystem,
  {
    scope,
    structure,
    isModule,
    extensionsOf,
    directory,
    keyOf,
    label,
  }: {
    scope: Directory;
    structure: NamespaceStructure;
    isModule: ModuleMatcher;
    extensionsOf: LanguageExtensions;
    directory: NamespaceDirectory;
    keyOf(path: string): string;
    label: string;
  },
): Promise<Alias[]> {
  const { indexFile } = structure;

  const [indexes, files] = await Promise.all([
    listIndexDirectories(filesystem, structure, isModule, directory),
    listFixedRoleFiles(filesystem, structure, directory),
  ]);

  return [
    ...(indexFile === undefined
      ? []
      : indexes.map((path): Alias => {
          return {
            key: `#${keyOf(path)}`,
            target: getAliasTarget(scope, join(path, indexFile)),
            source: `${label} ${path}`,
            path,
          };
        })),
    ...files.flatMap((path) => {
      return createFileAlias(scope, path, {
        key: keyOf(path),
        label,
        extensionsOf,
      });
    }),
  ];
}
