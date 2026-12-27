import { basename, extname } from "node:path";

import { assemble, filter, flatMap, join, map } from "@auaust/toolkit/array";
import {
  defined,
  entries,
  freeze,
  getOwn,
  record,
} from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { entryRoleName } from "#batiment/roles/constants";
import {
  collectStructureNodes,
  getRootEntryFile,
  isPlaced,
  listNamespaceDirectories,
  qualifyPath,
  type AddressResolver,
  type NamespaceFileNames,
  type StructureNode,
  type WalkedNamespace,
} from "#batiment/structure";
import type { StructureDiagnostic } from "#batiment/report";
import type { File } from "#types";

const subpathPrefix = "./";
const rootSubpath = ".";
const internalsSubpath = "internals";

function toSubpath(segments: readonly string[], node: StructureNode): string {
  const declared = node.contributed?.specifier;

  if (declared === undefined) {
    return `${subpathPrefix}${join(segments, "/")}`;
  }

  return startsWith(declared, subpathPrefix)
    ? declared
    : `${subpathPrefix}${declared}`;
}

type Roles = WalkedNamespace["roles"];

function collectRoleSubpaths(
  subpath: string,
  node: StructureNode,
  roles: Roles,
  atRoot = subpath === rootSubpath,
): (readonly [string, File])[] {
  return flatMap(entries(node.roleFiles ?? {}), ([role, files]) => {
    const contract = getOwn(roles, role)?.contract;

    if (contract === undefined || !isPlaced(contract.subpath, atRoot)) {
      return [];
    }

    return map(files, (file) => {
      return [`${subpath}/${basename(file, extname(file))}`, file] as const;
    });
  });
}

function collectDeclaredExports(
  subpath: string,
  node: StructureNode,
): (readonly [string, File])[] {
  return map(entries(node.contributed?.exports ?? {}), ([name, file]) => {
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

  return flatMap(node.children, (child) => {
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

function listPrivateExports({
  id,
  root,
  sourcesOf,
}: WalkedNamespace): StructureDiagnostic[] {
  return map(
    filter(collectStructureNodes(root), (node) => {
      return node.contributed?.exports !== undefined && node.public !== true;
    }),
    ({ path }) => {
      const source = sourcesOf(path)?.["exports"];

      return freeze({
        severity: "error",
        code: "private-domain-exports",
        message: `${path} declares exports, but only a public domain has a specifier to scope them under; dropping them`,
        blocking: true,
        namespace: id,
        files: freeze(assemble(source?.files)),
        ...defined({ config: source?.config }),
      });
    },
  );
}

/**
 * Addresses files by the package subpaths their domains and roles expose, every
 * domain's index included under `/internals` with `internals`, unless the
 * domain says otherwise.
 */
export function createPackageAddressResolver({
  internals,
}: {
  internals: boolean;
}): AddressResolver {
  return (namespace) => {
    const { id, root, roles, entryFile, indexFile } = namespace;
    const found = new Map<string, File>();
    const diagnostics = listPrivateExports(namespace);
    const rootEntry = getRootEntryFile(namespace);
    const directories = listNamespaceDirectories(namespace);

    const rootEntries = flatMap(directories, ({ node }) => {
      return getOwn(node.roleFiles ?? {}, entryRoleName) ?? [];
    });

    function collectEntries(
      node: StructureNode,
      segments: readonly string[],
    ): (readonly [string, File])[] {
      return flatMap(node.children, (child) => {
        if (child.kind === "namespace") {
          return collectEntries(child, segments);
        }

        if (child.kind === "directory") {
          return collectEntries(
            child,
            child.qualified === true ? [...segments, child.name] : segments,
          );
        }

        if (child.kind !== "domain") {
          return [];
        }

        const path = [...segments, child.name];
        const subpath = toSubpath(path, child);

        return assemble(
          child.public === true &&
            entryFile !== undefined && [
              [subpath, `${child.path}/${entryFile}`] as const,
              ...collectRoleSubpaths(subpath, child, roles),
              ...collectRoleBarrels(subpath, child, namespace, roles),
              ...collectDeclaredExports(subpath, child),
            ],
          (child.contributed?.internals ?? internals) &&
            indexFile !== undefined && [
              [
                `${subpath}/${internalsSubpath}`,
                `${child.path}/${indexFile}`,
              ] as const,
            ],
          collectEntries(child, path),
        );
      });
    }

    for (const [subpath, file] of [
      ...map(
        filter(rootEntries, (file) => {
          return file === rootEntry;
        }),
        (file) => {
          return [rootSubpath, file] as const;
        },
      ),
      ...flatMap(directories, ({ node }) => {
        const subpath = node.qualified === true
          ? `${subpathPrefix}${qualifyPath(node, rootSubpath)}`
          : rootSubpath;

        return [
          ...collectRoleSubpaths(subpath, node, roles, true),
          ...collectRoleBarrels(subpath, node, namespace, roles, true),
        ];
      }),
      ...collectEntries(root, []),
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
  };
}
