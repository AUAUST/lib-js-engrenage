import { join, posix } from "node:path";

import { toArray } from "@auaust/toolkit/array";
import { unique } from "@auaust/toolkit/iterable";
import { getOwn } from "@auaust/toolkit/object";

import {
  isPlaced,
  type NamespaceDirectory,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { ModuleMatcher } from "#project/environments";
import type { Directory } from "#types/Directory.ts";

function contains(directory: Directory, path: string): boolean {
  return path === directory || path.startsWith(`${directory}/`);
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
      !role.children.some((child) => contains(child.path, file))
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
  { indexFile, roles }: NamespaceStructure,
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
  structure: NamespaceStructure,
  isModule: ModuleMatcher,
  located: { node: StructureNode; atRoot: boolean },
): Promise<Directory[]> {
  const [own, nested] = await Promise.all([
    listOwnIndexDirectories(filesystem, structure, isModule, located),
    Promise.all(
      located.node.children.map((child) => {
        return listNestedIndexDirectories(filesystem, structure, isModule, {
          node: child,
          atRoot: located.atRoot && child.kind === "role",
        });
      }),
    ),
  ]);

  return [...own, ...nested.flat()];
}

async function listChildIndexDirectories(
  filesystem: Filesystem,
  structure: NamespaceStructure,
  isModule: ModuleMatcher,
  child: StructureNode,
): Promise<Directory[]> {
  const [indexes, top] = await Promise.all([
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
 * domain's, and each barrel a role's `index` option generates, derived from the
 * role's modules so a barrel no sync wrote yet counts.
 */
export async function listIndexDirectories(
  filesystem: Filesystem,
  structure: NamespaceStructure,
  isModule: ModuleMatcher,
  { node }: NamespaceDirectory,
): Promise<Directory[]> {
  const children = await Promise.all(
    node.children.map((child) => {
      return listChildIndexDirectories(filesystem, structure, isModule, child);
    }),
  );

  return children.flat();
}
