import { basename, extname } from "node:path";

import { assemble } from "@auaust/toolkit/array";
import { entries, freeze, getOwn, record } from "@auaust/toolkit/object";

import { entryRoleName } from "#batiment/roles/constants";
import { getRootEntryFile } from "#batiment/structure/utils/getRootEntryFile.ts";
import { isPlaced } from "#batiment/structure/utils/isPlaced.ts";
import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import { qualifyPath } from "#batiment/structure/utils/qualifyPath.ts";
import type { StructureDiagnostic } from "#batiment/report";
import type {
  NamespaceFileNames,
  NamespaceStructure,
  StructureNode,
  StructureRole,
} from "#batiment/structure/types";
import type { File } from "#types";

const subpathPrefix = "./";
const rootSubpath = ".";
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
  atRoot = subpath === rootSubpath,
): (readonly [string, File])[] {
  return entries(node.roleFiles ?? {}).flatMap(([role, files]) => {
    const contract = getOwn(roles, role)?.contract;

    if (contract === undefined || !isPlaced(contract.subpath, atRoot)) {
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
  atRoot = subpath === rootSubpath,
): (readonly [string, File])[] {
  const { indexFile } = files;

  if (indexFile === undefined) {
    return [];
  }

  return node.children.flatMap((child) => {
    const contract = child.kind === "role" && child.role !== undefined
      ? getOwn(roles, child.role)?.contract
      : undefined;

    if (
      contract === undefined ||
      !isPlaced(contract.index, atRoot) ||
      !isPlaced(contract.subpath, atRoot)
    ) {
      return [];
    }

    return [
      [`${subpath}/${child.name}`, `${child.path}/${indexFile}`] as const,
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
    if (child.kind === "namespace") {
      return collectEntries(child, segments, files, roles);
    }

    if (child.kind === "directory") {
      return collectEntries(
        child,
        child.qualified === true ? [...segments, child.name] : segments,
        files,
        roles,
      );
    }

    if (child.kind !== "domain") {
      return [];
    }

    const path = [...segments, child.name];
    const subpath = toSubpath(path, child);

    return assemble(
      child.public === true &&
        files.entryFile !== undefined && [
          [subpath, `${child.path}/${files.entryFile}`] as const,
          ...collectRoleSubpaths(subpath, child, roles),
          ...collectRoleBarrels(subpath, child, files, roles),
          ...collectDeclaredExports(subpath, child),
        ],
      child.internals === true &&
        files.indexFile !== undefined && [
          [
            `${subpath}/${internalsSubpath}`,
            `${child.path}/${files.indexFile}`,
          ] as const,
        ],
      collectEntries(child, path, files, roles),
    );
  });
}

/**
 * Resolves the package entries of the walked `structure`, its findings naming it
 * by `id`, its namespace ID.
 */
export function resolveDomainEntries(
  id: string,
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
      .map((file) => [rootSubpath, file] as const),
    ...directories.flatMap(({ node }) => {
      const subpath = node.qualified === true
        ? `${subpathPrefix}${qualifyPath(node, rootSubpath)}`
        : rootSubpath;

      return [
        ...collectRoleSubpaths(subpath, node, roles, true),
        ...collectRoleBarrels(subpath, node, structure, roles, true),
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
          namespace: id,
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
