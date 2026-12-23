import { extname, matchesGlob, posix, relative, resolve } from "node:path";

import { assemble, toSorted } from "@auaust/toolkit/array";
import { memoize } from "@auaust/toolkit/function";
import { entries, freeze, getOwn, values } from "@auaust/toolkit/object";

import {
  getFileEnvironment,
  type EnvironmentPlacements,
} from "#batiment/environments";
import { toPosixPath } from "#batiment/files";
import { getIndexFile, type ResolvedRoles } from "#batiment/roles";
import {
  entryRoleName,
  indexRoleName,
  noRoles,
} from "#batiment/roles/constants";
import { getNamespaceId, type Scope, type TestVariant } from "#batiment/scopes";
import { projectRoot } from "#batiment/structure/constants";
import { classifyEntityFile } from "#batiment/structure/utils/classifyEntityFile.ts";
import { createRootFileLocator } from "#batiment/structure/utils/createRootFileLocator.ts";
import { createStructureEntity } from "#batiment/structure/utils/createStructureEntity.ts";
import { extendEntityLineage } from "#batiment/structure/utils/extendEntityLineage.ts";
import { extendRoleLocation } from "#batiment/structure/utils/extendRoleLocation.ts";
import { getAliasSpecifier } from "#batiment/structure/utils/getAliasSpecifier.ts";
import { getDirectoryRoles } from "#batiment/structure/utils/getDirectoryRoles.ts";
import { inheritPublicRoles } from "#batiment/structure/utils/inheritPublicRoles.ts";
import { isPublicRole } from "#batiment/structure/utils/isPublicRole.ts";
import { listDirectoryLineages } from "#batiment/structure/utils/listDirectoryLineages.ts";
import { listNamedFileRoles } from "#batiment/structure/utils/listNamedFileRoles.ts";
import { qualifyPath } from "#batiment/structure/utils/qualifyPath.ts";
import type { EntityIndex } from "#batiment/structure/apis";
import type {
  Entity,
  LocatedEntity,
  NamedFileRole,
  NamespaceStructure,
  ResolvedAliases,
  ResolvedStructure,
  StructureNode,
} from "#batiment/structure/types";
import type { Directory, File, Globs } from "#types";

const selfSubpath = ".";
const noNamedFileRoles: readonly NamedFileRole[] = freeze([]);

function sortVariants(
  variants: readonly TestVariant[],
): readonly TestVariant[] {
  return toSorted(variants, (first, second) => {
    return second.marker.length - first.marker.length;
  });
}

/**
 * Indexes the files of `scope` from its walked `structure`; `rootFiles` holds,
 * by namespace name, the globs of root files relative to `root`.
 */
export function createEntityIndex({
  root,
  scope,
  structure,
  rootFiles,
  environments,
  roles: namespaceRoles,
  testPatterns,
  outDir,
  aliases,
  extensions,
  packageName,
}: {
  root: Directory;
  scope: Scope;
  structure: ResolvedStructure;
  rootFiles: Readonly<Partial<Record<string, Globs>>>;
  environments: EnvironmentPlacements;
  roles: Readonly<Partial<Record<string, ResolvedRoles>>>;
  testPatterns: Readonly<Partial<Record<string, Globs>>>;
  outDir: Directory | undefined;
  aliases: ResolvedAliases;
  extensions: readonly string[];
  packageName: string | undefined;
}): EntityIndex {
  const directories = new Map<Directory, LocatedEntity>();
  const specifiers = [...aliases.src, ...aliases.global];

  function aliasSpecifierOf(path: string): string | undefined {
    return getAliasSpecifier(
      specifiers,
      posix.relative(scope.dir, path),
      extensions,
    );
  }

  const { namespaces } = scope;

  const publicEntries = new Map(
    namespaces
      .filter(({ kind }) => kind.entries === true)
      .flatMap(({ name }) => entries(getOwn(structure, name)?.entries ?? {}))
      .map(([subpath, file]) => [file, subpath] as const),
  );

  const variants = new Map(
    namespaces.map(({ id, kind }) => {
      return [id, sortVariants(kind.variants ?? [])] as const;
    }),
  );

  function variantOf(namespace: string | undefined, path: string) {
    if (namespace !== undefined) {
      return variants.get(namespace)?.find(({ name }) => {
        return (getOwn(testPatterns, name) ?? []).some((glob) => {
          return matchesGlob(path, glob);
        });
      })?.name;
    }
  }

  function rolesOf(name: string): ResolvedRoles {
    return getOwn(namespaceRoles, name) ?? noRoles;
  }

  function register(path: Directory, located: LocatedEntity) {
    if (path !== projectRoot && !directories.has(path)) {
      directories.set(path, located);
    }
  }

  function surfaceOf(
    node: StructureNode,
    namespace: NamespaceStructure,
    publicRoles: readonly string[],
  ) {
    const directoryRoles = getDirectoryRoles(namespace, node.path);
    const contracts = directoryRoles.roles;
    const indexFile = getIndexFile(directoryRoles);

    const extension = extname(indexFile ?? "");
    const entry = publicEntries.get(`${node.path}/${namespace.entryFile}`);
    const directories = node.children.filter(({ kind }) => kind === "role");

    const roles = directories
      .filter(({ role }) => {
        return (
          role !== undefined && isPublicRole(role, contracts[role], publicRoles)
        );
      })
      .map(({ path }) => aliasSpecifierOf(`${path}/*${extension}`));

    const roleFiles = entries(node.roleFiles ?? {}).flatMap(([role, files]) => {
      return isPublicRole(role, contracts[role], publicRoles) ? files : [];
    });

    const [index, ...barrels] = indexFile === undefined
      ? []
      : [node, ...directories].map(({ path }) => posix.join(path, indexFile));

    const packaged = [...roleFiles, ...barrels].map((file) => {
      const subpath = publicEntries.get(file);

      return subpath === undefined || packageName === undefined
        ? undefined
        : `${packageName}${subpath.slice(selfSubpath.length)}`;
    });

    return freeze(
      [
        index === undefined ? undefined : aliasSpecifierOf(index),
        ...roles,
        ...roleFiles.map((file) => aliasSpecifierOf(file)),
        ...packaged,
        entry === undefined || packageName === undefined
          ? undefined
          : `${packageName}${entry.slice(selfSubpath.length)}`,
      ].filter((specifier) => specifier !== undefined),
    );
  }

  function visit(
    node: StructureNode,
    parent: Entity,
    namespace: NamespaceStructure,
    directory: Pick<StructureNode, "path" | "name" | "qualified">,
  ) {
    const role = node.kind === "role" ? node.role : undefined;
    const roles = getDirectoryRoles(namespace, node.path);

    const contract = role === undefined
      ? undefined
      : namespace.roles[role]?.contract;

    const named = freeze(
      listNamedFileRoles(
        contract?.roles ?? [],
        (name) => {
          return namespace.roles[name]?.contract;
        },
        node.fileNames,
      ),
    );

    const publicRoles = inheritPublicRoles(parent.publicRoles, node);

    const entity: Entity = freeze({
      ...parent,
      path: node.path,
      kind: node.kind,
      group: node.group === true,
      lineage: extendEntityLineage(parent.lineage, node, node.path),
      location: extendRoleLocation(parent.location, node),
      domain: node.kind === "domain"
        ? qualifyPath(directory, posix.relative(directory.path, node.path))
        : parent.domain,
      surface: node.kind === "domain"
        ? surfaceOf(node, namespace, publicRoles)
        : parent.surface,
      collects: node.kind === "domain"
        ? freeze(assemble(node.collects))
        : parent.collects,
      role,
      contract,
      effects: role === undefined ? undefined : node.effects,
      publicRoles,
      public: isPublicRole(role, contract, publicRoles),
    });

    register(node.path, {
      entity,
      roles,
      named,
      covers: node.kind === "role",
    });

    for (const child of node.children) {
      visit(child, entity, namespace, directory);
    }
  }

  for (const namespace of values(structure)) {
    if (namespace === undefined) {
      continue;
    }

    const { root: tree, name } = namespace;
    const lineages = listDirectoryLineages(namespace);

    for (const { directory, node, lineage } of lineages) {
      const base = createStructureEntity(name, directory, scope.key);

      const entity: Entity = freeze({
        ...base,
        kind: node.kind,
        group: tree.group === true,
        lineage,
        location: extendRoleLocation(base.location, {
          kind: "namespace",
          name: posix.basename(directory),
          path: directory,
        }),
      });

      register(directory, {
        entity,
        roles: getDirectoryRoles(namespace, directory),
        named: noNamedFileRoles,
        covers: false,
      });

      for (const child of node.children) {
        if (child.path.startsWith(`${directory}/`)) {
          visit(child, entity, namespace, { ...node, path: directory });
        }
      }
    }
  }

  for (const { name, dirs } of namespaces) {
    for (const directory of dirs) {
      register(directory, {
        entity: createStructureEntity(name, directory, scope.key),
        roles: rolesOf(name),
        named: noNamedFileRoles,
        covers: true,
      });
    }
  }

  register(scope.dir, {
    entity: createStructureEntity(undefined, scope.dir, scope.key),
    roles: undefined,
    named: noNamedFileRoles,
    covers: true,
  });

  if (outDir !== undefined) {
    register(outDir, {
      entity: createStructureEntity("dist", outDir, scope.key),
      roles: undefined,
      named: noNamedFileRoles,
      covers: true,
    });
  }

  const locateRootFile = createRootFileLocator(scope, rootFiles, rolesOf);

  const nearest = memoize(
    (
      directory: Directory,
    ):
      | { readonly path: Directory; readonly located: LocatedEntity }
      | undefined => {
      for (
        let current = directory, parent = posix.dirname(current);
        current !== parent;
        current = parent, parent = posix.dirname(current)
      ) {
        const located = directories.get(current);

        if (located !== undefined) {
          return { path: current, located };
        }
      }
    },
  );

  function locate(directory: Directory): LocatedEntity | undefined {
    const found = nearest(directory);

    return found !== undefined &&
      (found.path === directory || found.located.covers)
      ? found.located
      : undefined;
  }

  function toProjectPath(file: File): string {
    return toPosixPath(relative(root, resolve(root, file)));
  }

  const describe = memoize((file: File): Entity | undefined => {
    const path = toProjectPath(file);
    const located = locateRootFile(path) ?? locate(posix.dirname(path));

    if (located === undefined) {
      return;
    }

    const { entity } = located;
    const variant = variantOf(entity.namespace, path);

    const {
      role,
      fileRole,
      contract,
      effects,
    } = classifyEntityFile(path, located, variant);

    return freeze({
      ...entity,
      role,
      fileRole,
      contract,
      effects,
      public: (
        isPublicRole(role, contract, entity.publicRoles) ||
        role === indexRoleName ||
        role === entryRoleName
      ),
      variant,
      environment: getFileEnvironment(environments, path),
    });
  });

  const structures = new Map(
    values(structure).flatMap((namespace) => {
      return namespace === undefined
        ? []
        : [[getNamespaceId(scope.key, namespace.name), namespace] as const];
    }),
  );

  return {
    entityOf: describe,
    scopeOf(file) {
      return toProjectPath(file).startsWith("../") ? undefined : scope.dir;
    },
    structureOf(file) {
      const namespace = describe(file)?.namespace;

      return namespace === undefined ? undefined : structures.get(namespace);
    },
    specifierOf(file) {
      return aliasSpecifierOf(toProjectPath(file));
    },
    entrySubpathOf: (file) => publicEntries.get(toProjectPath(file)),
    // @debt holds the files of another environment's placement nested in a namespace directory, which the walk stops at, so they read as unclassified unless a namespace lists that placement
    withinStructure(file) {
      return nearest(posix.dirname(toProjectPath(file))) !== undefined;
    },
  };
}
