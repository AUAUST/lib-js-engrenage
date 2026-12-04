import { join, posix } from "node:path";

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
  for (const [key, shared] of Map.groupBy(files, (alias) => alias.key)) {
    if (shared.length > 1) {
      throw new Error(
        `${shared
          .map(({ path }) => {
            return path;
          })
          .join(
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
  declarations: string | undefined,
  extensionsOf: LanguageExtensions,
  isModule: ModuleMatcher,
): Promise<Alias[]> {
  const { indexFile, entryFile } = structure;
  const namespaceDirectories = listNamespaceDirectories(structure);

  const aliases = await Promise.all(
    namespaceDirectories.map(async (directory) => {
      function keyOf(path: string): string {
        const key = posix.relative(directory.directory, path);

        return qualifyPath(directory.node, key);
      }

      const listed = await filesystem.list(directory.directory, {
        recursive: false,
      });

      const files = listed.flatMap((file): Alias[] => {
        const name = posix.basename(file);

        if (
          name === indexFile ||
          name === entryFile ||
          (declarations !== undefined && name.endsWith(declarations))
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
        ...directory.node.children.map((child) => {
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

  const files = aliases.flatMap((each) => each.files);

  assertUniqueRootFiles(structure.name, files);

  return [...aliases.flatMap(({ held }) => held), ...files];
}
