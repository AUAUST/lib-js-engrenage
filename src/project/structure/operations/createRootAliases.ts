import { posix } from "node:path";

import { filter, flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import {
  listNamespaceDirectories,
  type Alias,
  type NamespaceStructure,
} from "#batiment/structure";
import { createExactAliases } from "#project/structure/operations/createExactAliases.ts";
import { createDirectoryAlias } from "#project/structure/utils/createDirectoryAlias.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { LanguageExtensions, ModuleMatcher } from "#project/environments";
import type { Directory } from "#types";

/**
 * The aliases of `dir`, a directory of the top-level namespace `name`: every
 * file below it by its path in `scope`, then each index and fixed role file
 * `structure` gives it. None when it is missing on disk.
 */
export async function createRootAliases(
  filesystem: Filesystem,
  {
    scope,
    name,
    dir,
    structure,
    isModule,
    extensionsOf,
  }: {
    scope: Directory;
    name: string;
    dir: Directory;
    structure: NamespaceStructure | undefined;
    isModule: ModuleMatcher;
    extensionsOf: LanguageExtensions;
  },
): Promise<Alias[]> {
  if (!(await filesystem.isDirectory(dir))) {
    return [];
  }

  const label = `${name} environment`;

  const exact = structure === undefined
    ? []
    : await awaitAll(
        map(
          filter(listNamespaceDirectories(structure), ({ directory }) => {
            return directory === dir;
          }),
          (directory) => {
            return createExactAliases(filesystem, {
              scope,
              structure,
              isModule,
              extensionsOf,
              directory,
              keyOf: (path) => posix.relative(scope, path),
              label,
            });
          },
        ),
      );

  return [
    createDirectoryAlias(scope, dir, {
      key: posix.relative(scope, dir),
      source: label,
    }),
    ...flat(exact),
  ];
}
