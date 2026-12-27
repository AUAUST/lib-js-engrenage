import { posix } from "node:path";

import { flatMap, map, some } from "@auaust/toolkit/array";
import { entries, freeze, getOwn, record } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";
import type { OptionPath } from "@auaust/nexus/options";

import type {
  DeclaredStructure,
  StructureMetadata,
} from "#batiment/structure/types";
import type { Directories, Directory } from "#types";

const namespaceRoot = ".";

function isWithin(path: string, name: string): boolean {
  return path === name || startsWith(path, `${name}/`);
}

// @debt a config key naming a qualified directory itself, and `qualified` set in a metafile other than a spanning namespace's directory, are dropped without a diagnostic
/**
 * Each directory's config declarations, keyed relative to it: a qualified one
 * takes the keys under its name, others those outside every qualified name.
 */
export function selectDirectoryDeclarations({
  scope,
  directories,
  metadata,
  declared,
  optionPaths,
}: {
  scope: Directory;
  directories: Directories;
  metadata: readonly StructureMetadata[];
  declared: DeclaredStructure;
  optionPaths: Readonly<Record<Directory, OptionPath>>;
}): readonly {
  readonly directory: Directory;
  /**
   * Its name, when it is qualified.
   */
  readonly qualifiedName: string | undefined;
  readonly declared: DeclaredStructure;
  readonly optionPaths: Readonly<Record<Directory, OptionPath>>;
}[] {
  const qualified = new Map(
    flatMap(directories, (directory) => {
      const isQualified = some(metadata, (located) => {
        return (
          located.directory === directory &&
          located.path === namespaceRoot &&
          located.fields.qualified?.value === true
        );
      });

      return isQualified
        ? [[directory, posix.relative(scope, directory)] as const]
        : [];
    }),
  );

  const names = [...qualified.values()];

  return map(directories, (directory) => {
    const name = qualified.get(directory);

    function select<Node>(
      nodes: Readonly<Record<string, Node>>,
    ): (readonly [string, string, Node])[] {
      return flatMap(entries(nodes), ([path, node]) => {
        if (name !== undefined) {
          return startsWith(path, `${name}/`)
            ? [[path, path.slice(name.length + 1), node] as const]
            : [];
        }

        return some(names, (each) => isWithin(path, each))
          ? []
          : [[path, path, node] as const];
      });
    }

    const namespaces = select(declared.namespaces);
    const domains = select(declared.domains);

    return freeze({
      directory,
      qualifiedName: name,
      declared: freeze({
        namespaces: freeze(
          record(map(namespaces, ([, key, node]) => [key, node])),
        ),
        domains: freeze(record(map(domains, ([, key, node]) => [key, node]))),
      }),
      optionPaths: freeze({
        ...optionPaths,
        ...record(
          flatMap([...namespaces, ...domains], ([path, key]) => {
            const option = getOwn(optionPaths, path);

            return option === undefined ? [] : [[key, option] as const];
          }),
        ),
      }),
    });
  });
}
