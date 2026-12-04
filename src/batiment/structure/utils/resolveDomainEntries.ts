import { basename, extname } from "node:path";

import { entries, freeze, getOwn, record } from "@auaust/toolkit/object";

import { entryRoleName } from "#batiment/roles/constants.ts";
import { getRootEntryFile } from "#batiment/structure/utils/getRootEntryFile.ts";
import { isPlaced } from "#batiment/structure/utils/isPlaced.ts";
import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import type { StructureDiagnostic } from "#batiment/report/index.ts";
import type { NamespaceFileNames } from "#batiment/structure/types/NamespaceFileNames.ts";
import type { NamespaceStructure } from "#batiment/structure/types/NamespaceStructure.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";
import type { StructureRole } from "#batiment/structure/types/StructureRole.ts";
import type { File } from "#types/File.ts";

const subpathPrefix = "./";
const internalsSubpath = "internals";

function toSubpath(segments: readonly string[], node: StructureNode): string {
  const declared = node.specifier;

  if (declared === undefined) {
    return `${subpathPrefix}${segments.join("/")}`;
  }

  return declared.startsWith(subpathPrefix)
    ? declared
    : `${subpathPrefix}${declared}`;
}

type Roles = Readonly<Record<string, StructureRole>>;

function collectRoleSubpaths(
  subpath: string,
  node: StructureNode,
  roles: Roles,
): (readonly [string, File])[] {
  return entries(node.roleFiles ?? {}).flatMap(([role, files]) => {
    const contract = getOwn(roles, role)?.contract;

    if (
      contract === undefined ||
      !isPlaced(contract.subpath, subpath === ".")
    ) {
      return [];
    }

    return files.map((file) => {
      return [`${subpath}/${basename(file, extname(file))}`, file] as const;
    });
  });
}

function collectDeclaredExports(
  subpath: string,
  node: StructureNode,
): (readonly [string, File])[] {
  return entries(node.exports ?? {}).map(([name, file]) => {
    return [`${subpath}/${name}`, `${node.path}/${file}`] as const;
  });
}

function collectRoleBarrels(
  subpath: string,
  node: StructureNode,
  files: NamespaceFileNames,
  roles: Roles,
): (readonly [string, File])[] {
  return node.children.flatMap((child) => {
    const contract = child.kind === "role" && child.role !== undefined
      ? getOwn(roles, child.role)?.contract
      : undefined;

    const atRoot = subpath === ".";

    if (
      contract === undefined ||
      !isPlaced(contract.index, atRoot) ||
      !isPlaced(contract.subpath, atRoot)
    ) {
      return [];
    }

    return [
      [`${subpath}/${child.name}`, `${child.path}/${files.indexFile}`] as const,
    ];
  });
}

function collectEntries(
  node: StructureNode,
  segments: readonly string[],
  files: NamespaceFileNames,
  roles: Roles,
): (readonly [string, File])[] {
  return node.children.flatMap((child) => {
    if (child.kind === "namespace" || child.kind === "directory") {
      return collectEntries(child, segments, files, roles);
    }

    if (child.kind !== "domain") {
      return [];
    }

    const path = [...segments, child.name];
    const subpath = toSubpath(path, child);

    return [
      ...(child.public === true && files.entryFile !== undefined
        ? [
            [subpath, `${child.path}/${files.entryFile}`] as const,
            ...collectRoleSubpaths(subpath, child, roles),
            ...collectRoleBarrels(subpath, child, files, roles),
            ...collectDeclaredExports(subpath, child),
          ]
        : []),
      ...(child.internals === true
        ? [
            [
              `${subpath}/${internalsSubpath}`,
              `${child.path}/${files.indexFile}`,
            ] as const,
          ]
        : []),
      ...collectEntries(child, path, files, roles),
    ];
  });
}

export function resolveDomainEntries(
  structure: Omit<NamespaceStructure, "entries" | "unreached" | "diagnostics">,
): {
  readonly entries: Readonly<Record<string, File>>;
  readonly diagnostics: readonly StructureDiagnostic[];
} {
  const found = new Map<string, File>();
  const diagnostics: StructureDiagnostic[] = [];

  const { root, roles } = structure;

  const rootEntry = getRootEntryFile(structure);

  const directories = listNamespaceDirectories(structure);

  const rootEntries = directories.flatMap(({ node }) => {
    return getOwn(node.roleFiles ?? {}, entryRoleName) ?? [];
  });

  for (const [subpath, file] of [
    ...rootEntries
      .filter((file) => file === rootEntry)
      .map((file) => [".", file] as const),
    ...directories.flatMap(({ node }) => {
      return [
        ...collectRoleSubpaths(".", node, roles),
        ...collectRoleBarrels(".", node, structure, roles),
      ];
    }),
    ...collectEntries(root, [], structure, roles),
  ]) {
    const previous = found.get(subpath);

    if (previous !== undefined) {
      diagnostics.push(
        freeze({
          severity: "error",
          code: "shared-specifier",
          message: `${previous} and ${file} share the specifier '${subpath}': declare a distinct 'specifier' on the domain of one of them; keeping ${previous}`,
          blocking: true,
          namespace: structure.name,
          files: freeze([previous, file]),
        }),
      );

      continue;
    }

    found.set(subpath, file);
  }

  return freeze({
    entries: freeze(record([...found])),
    diagnostics: freeze(diagnostics),
  });
}
