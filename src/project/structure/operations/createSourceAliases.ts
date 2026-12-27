import { join, posix } from "node:path";

import { flatMap, map, some, join as toolkitJoin } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { endsWith } from "@auaust/toolkit/string";

import { namespaceMetadataFile } from "#batiment/scopes/constants";
import {
  listNamespaceDirectories,
  qualifyPath,
  type Alias,
  type NamespaceStructure,
} from "#batiment/structure";
import { createExactAliases } from "#project/structure/operations/createExactAliases.ts";
import { createFileAlias } from "#project/structure/utils/createFileAlias.ts";
import { getAliasTarget } from "#project/structure/utils/getAliasTarget.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { LanguageExtensions, ModuleMatcher } from "#project/environments";
import type { Directory } from "#types";

const sourceLabel = "src entry";

function createPatternAlias(
  scope: Directory,
  name: string,
  path: Directory,
): Alias {
  return {
    key: `#${name}/*`,
    target: `${getAliasTarget(scope, path)}/*`,
    source: `${sourceLabel} ${path}`,
    path,
  };
}

function assertUniqueRootFiles(namespace: string, files: readonly Alias[]) {
  for (const [key, shared] of groupByToMap(files, (alias) => alias.key)) {
    if (shared.length > 1) {
      throw new Error(
        `${toolkitJoin(
          map(shared, ({ path }) => {
            return path;
          }),
          " and ",
        )} share the alias ${key} in several directories of the ${namespace} namespace, which address their root files by name alone: rename or move all but one, or set \`qualified\` in the ${namespaceMetadataFile} of their directories to address each file under its directory name`,
      );
    }
  }
}

export async function createSourceAliases(
  filesystem: Filesystem,
  scope: Directory,
  structure: NamespaceStructure,
  declarations: readonly string[],
  extensionsOf: LanguageExtensions,
  isModule: ModuleMatcher,
): Promise<Alias[]> {
  const { indexFile, entryFile } = structure;
  const namespaceDirectories = listNamespaceDirectories(structure);

  const aliases = await awaitAll(
    map(namespaceDirectories, async (directory) => {
      function keyOf(path: string): string {
        const key = posix.relative(directory.directory, path);

        return qualifyPath(directory.node, key);
      }

      const listed = await filesystem.list(directory.directory, {
        recursive: false,
      });

      const files = flatMap(listed, (file): Alias[] => {
        const name = posix.basename(file);

        if (
          name === indexFile ||
          name === entryFile ||
          some(declarations, (suffix) => endsWith(name, suffix))
        ) {
          return [];
        }

        return createFileAlias(scope, join(directory.directory, name), {
          key: keyOf(join(directory.directory, name)),
          label: sourceLabel,
          extensionsOf,
        });
      });

      const held = [
        ...map(directory.node.children, (child) => {
          return createPatternAlias(scope, keyOf(child.path), child.path);
        }),
        ...(await createExactAliases(filesystem, {
          scope,
          structure,
          isModule,
          extensionsOf,
          directory,
          keyOf,
          label: sourceLabel,
        })),
      ];

      return { held, files };
    }),
  );

  const files = flatMap(aliases, (each) => each.files);

  assertUniqueRootFiles(structure.name, files);

  return [...flatMap(aliases, ({ held }) => held), ...files];
}
