import { join, posix } from "node:path";

import { flat, map, some, toArray } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { unique } from "@auaust/toolkit/iterable";
import { getOwn } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import {
  isPlaced,
  type NamespaceDirectory,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { Directory } from "#types";

interface IndexedStructure extends Pick<NamespaceStructure, "roles"> {
  readonly indexFile: string;
}

function contains(directory: Directory, path: string): boolean {
  return path === directory || startsWith(path, `${directory}/`);
}

function listBarrelDirectories(
  role: StructureNode,
  files: readonly string[],
  { indexFile, isModule }: { indexFile: string; isModule: ModuleMatcher },
): Directory[] {
  const directories = new Set<Directory>();

  for (const file of files) {
    if (
      isModule(file) &&
      posix.basename(file) !== indexFile &&
      !some(role.children, (child) => contains(child.path, file))
    ) {
      for (
        let directory = posix.dirname(file);
        contains(role.path, directory);
        directory = posix.dirname(directory)
      ) {
        directories.add(directory);
      }
    }
  }

  return toArray(directories);
}

async function listOwnIndexDirectories(
  filesystem: Filesystem,
  { indexFile, roles }: IndexedStructure,
  isModule: ModuleMatcher,
  { node, atRoot }: { node: StructureNode; atRoot: boolean },
): Promise<Directory[]> {
  if (node.kind === "role") {
    const contract = node.role === undefined
      ? undefined
      : getOwn(roles, node.role)?.contract;

    return contract !== undefined && isPlaced(contract.index, atRoot)
      ? listBarrelDirectories(node, await filesystem.list(node.path), {
          indexFile,
          isModule,
        })
      : [];
  }

  return (node.kind === "domain" || node.kind === "namespace") &&
    (await filesystem.exists(join(node.path, indexFile)))
    ? [node.path]
    : [];
}

async function listNestedIndexDirectories(
  filesystem: Filesystem,
  structure: IndexedStructure,
  isModule: ModuleMatcher,
  located: { node: StructureNode; atRoot: boolean },
): Promise<Directory[]> {
  const [own, nested] = await awaitAll([
    listOwnIndexDirectories(filesystem, structure, isModule, located),
    awaitAll(
      map(located.node.children, (child) => {
        return listNestedIndexDirectories(filesystem, structure, isModule, {
          node: child,
          atRoot: located.atRoot && child.kind === "role",
        });
      }),
    ),
  ]);

  return [...own, ...flat(nested)];
}

async function listChildIndexDirectories(
  filesystem: Filesystem,
  structure: IndexedStructure,
  isModule: ModuleMatcher,
  child: StructureNode,
): Promise<Directory[]> {
  const [indexes, top] = await awaitAll([
    listNestedIndexDirectories(filesystem, structure, isModule, {
      node: child,
      atRoot: child.kind === "role",
    }),
    filesystem.exists(join(child.path, structure.indexFile)),
  ]);

  return toArray(unique(top ? [child.path, ...indexes] : indexes));
}

/**
 * The directories whose index file is a barrel among the top-level children
 * of `directory` and below: each child's index on disk, each namespace's and
 * domain's, and each one a role's `index` option generates, written yet or not.
 * None when the namespace names no index file.
 */
export async function listIndexDirectories(
  filesystem: Filesystem,
  { indexFile, roles }: NamespaceStructure,
  isModule: ModuleMatcher,
  { node }: NamespaceDirectory,
): Promise<Directory[]> {
  if (indexFile === undefined) {
    return [];
  }

  const structure = { indexFile, roles };

  const children = await awaitAll(
    map(node.children, (child) => {
      return listChildIndexDirectories(filesystem, structure, isModule, child);
    }),
  );

  return flat(children);
}
