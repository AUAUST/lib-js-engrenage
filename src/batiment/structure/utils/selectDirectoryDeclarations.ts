import { posix } from "node:path";

import { entries, freeze, getOwn, record } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import type {
  DeclaredStructure,
  StructureMetadata,
} from "#batiment/structure/types";
import type { Directories, Directory } from "#types";

const namespaceRoot = ".";

function isWithin(path: string, name: string): boolean {
  return path === name || path.startsWith(`${name}/`);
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
    directories.flatMap((directory) => {
      const isQualified = metadata.some((located) => {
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

  return directories.map((directory) => {
    const name = qualified.get(directory);

    function select<Node>(
      nodes: Readonly<Record<string, Node>>,
    ): (readonly [string, string, Node])[] {
      return entries(nodes).flatMap(([path, node]) => {
        if (name !== undefined) {
          return path.startsWith(`${name}/`)
            ? [[path, path.slice(name.length + 1), node] as const]
            : [];
        }

        return names.some((each) => isWithin(path, each))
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
          record(namespaces.map(([, key, node]) => [key, node])),
        ),
        domains: freeze(record(domains.map(([, key, node]) => [key, node]))),
      }),
      optionPaths: freeze({
        ...optionPaths,
        ...record(
          [...namespaces, ...domains].flatMap(([path, key]) => {
            const option = getOwn(optionPaths, path);

            return option === undefined ? [] : [[key, option] as const];
          }),
        ),
      }),
    });
  });
}
