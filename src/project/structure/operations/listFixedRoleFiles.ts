import { join, posix } from "node:path";

import { entries, getOwn, keys } from "@auaust/toolkit/object";

import { listStaticFileGlobs } from "#batiment/roles";
import {
  listNamedFileRoles,
  type NamespaceDirectory,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure";
import type { Filesystem } from "#foundation/filesystem";
import type { File } from "#types";

function isFixedFile(
  file: File,
  names: readonly string[],
  { indexFile, entryFile }: NamespaceStructure,
): boolean {
  const name = posix.basename(file);

  return name !== indexFile && name !== entryFile && names.includes(name);
}

function listAssignedFiles(
  structure: NamespaceStructure,
  node: StructureNode,
): File[] {
  return entries(node.roleFiles ?? {}).flatMap(([role, files]) => {
    const names = listStaticFileGlobs(
      getOwn(structure.roles, role)?.contract.file,
    );

    return files.filter((file) => isFixedFile(file, names, structure));
  });
}

function listRoleNames(
  { roles }: NamespaceStructure,
  owned: readonly string[],
  fileNames: StructureNode["fileNames"],
): string[] {
  return listNamedFileRoles(
    owned,
    (name) => {
      return getOwn(roles, name)?.contract;
    },
    fileNames,
  ).flatMap(({ globs }) => globs);
}

async function listNamedFiles(
  filesystem: Filesystem,
  structure: NamespaceStructure,
  node: StructureNode,
  names: readonly string[],
): Promise<File[]> {
  if (names.length === 0) {
    return [];
  }

  const files = await filesystem.list(node.path, { recursive: false });

  return files
    .map((file) => join(node.path, posix.basename(file)))
    .filter((file) => isFixedFile(file, names, structure));
}

async function listOwnFixedFiles(
  filesystem: Filesystem,
  structure: NamespaceStructure,
  node: StructureNode,
): Promise<File[]> {
  if (node.kind === "role") {
    const contract = node.role === undefined
      ? undefined
      : getOwn(structure.roles, node.role)?.contract;

    return listNamedFiles(
      filesystem,
      structure,
      node,
      listRoleNames(structure, contract?.roles ?? [], node.fileNames),
    );
  }

  // @debt the walk assigns no role files to a command group, so its fixed files are matched here again against the namespace's file roles
  return node.group === true
    ? listNamedFiles(
        filesystem,
        structure,
        node,
        listRoleNames(structure, keys(structure.roles), undefined),
      )
    : listAssignedFiles(structure, node);
}

async function listNodeFixedFiles(
  filesystem: Filesystem,
  structure: NamespaceStructure,
  node: StructureNode,
): Promise<File[]> {
  const [own, nested] = await Promise.all([
    listOwnFixedFiles(filesystem, structure, node),
    Promise.all(
      node.children.map((child) => {
        return listNodeFixedFiles(filesystem, structure, child);
      }),
    ),
  ]);

  return [...own, ...nested.flat()];
}

/**
 * The files below the top-level children of `directory` whose name is one a file
 * role fixes, such as `constants.ts` or a filled `define<Domain>Config.ts`, so
 * each names the one module it designates; index and entry files aside.
 */
export async function listFixedRoleFiles(
  filesystem: Filesystem,
  structure: NamespaceStructure,
  { node }: NamespaceDirectory,
): Promise<File[]> {
  const children = await Promise.all(
    node.children.map((child) => {
      return listNodeFixedFiles(filesystem, structure, child);
    }),
  );

  return children.flat();
}
