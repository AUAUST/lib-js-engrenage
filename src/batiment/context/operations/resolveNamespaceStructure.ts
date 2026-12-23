import { basename, posix } from "node:path";

import { object } from "@auaust/toolkit";
import { assemble, flat, sort } from "@auaust/toolkit/array";
import { freeze, getOwn, keys, record } from "@auaust/toolkit/object";

import { createStructureDomainResolver } from "#batiment/context/factories/createStructureDomainResolver.ts";
import { createStructureRoleResolver } from "#batiment/context/factories/createStructureRoleResolver.ts";
import { assignRoleFiles } from "#batiment/context/operations/assignRoleFiles.ts";
import { createStructureWalker } from "#batiment/context/operations/createStructureWalker.ts";
import {
  listForeignPlacements,
  type EnvironmentPlacements,
} from "#batiment/environments";
import {
  getEntryFile,
  getIndexFile,
  type NamespaceRoles,
  type ResolvedRoles,
  type RoleRegistry,
} from "#batiment/roles";
import { getNamespaceId, type DomainContract } from "#batiment/scopes";
import {
  collectStructureNodes,
  createMirrorClassifier,
  getStructureLayer,
  groupRoleFiles,
  listLayoutDiagnostics,
  listStrayFiles,
  listStructureRoles,
  listTestsRootDiagnostics,
  loosenStructureNode,
  type createStrayClassifier,
  type Layout,
  type NamespaceStructure,
  type StrayFile,
  type StructureNode,
  type StructureOptions,
  type TestsContext,
  type WalkedNamespace,
} from "#batiment/structure";
import type { ReadableFilesystem } from "#batiment/files";
import type { StructureDiagnostic } from "#batiment/report";
import type { Directories, Directory } from "#types";

const namespaceRoot = ".";

function dropCollects(
  node: StructureNode,
  dropped: ReadonlyMap<Directory, ReadonlySet<string>>,
): StructureNode {
  const roles = dropped.get(node.path);

  return freeze({
    ...node,
    ...(roles === undefined || node.collects === undefined
      ? {}
      : { collects: node.collects.filter((role) => !roles.has(role)) }),
    children: node.children.map((child) => dropCollects(child, dropped)),
  });
}

type NamespaceDeclaration = StructureOptions["namespaces"][string];

function describeNamespace(
  declaration: NamespaceDeclaration | undefined,
): Partial<StructureNode> {
  return {
    ...object.defined({ layers: declaration?.layers }),
    ...(declaration === undefined ? {} : { relation: declaration.relation }),
    ...object.defined({
      childKind: declaration?.children,
      purpose: declaration?.purpose,
      debt: declaration?.debt,
    }),
  };
}

export async function resolveNamespaceStructure({
  name,
  filesystem,
  scope,
  placements,
  dirs,
  options,
  directories,
  roles,
  directoryRoles,
  defined,
  tests,
  layout,
  domainContract,
  classifyStray,
}: {
  name: string;
  filesystem: ReadableFilesystem;
  scope: Directory;
  placements: EnvironmentPlacements;
  dirs: Directories;
  options: StructureOptions;
  directories: readonly {
    readonly directory: Directory;
    readonly options: StructureOptions;
    readonly qualified: boolean;
  }[];
  domainContract: DomainContract;
  roles?: NamespaceRoles | undefined;
  directoryRoles: ReadonlyMap<Directory, NamespaceRoles>;
  defined?: RoleRegistry;
  tests?: TestsContext;
  layout?: Layout | undefined;
  classifyStray: ReturnType<typeof createStrayClassifier>;
}): Promise<{
  readonly structure: Omit<
    NamespaceStructure,
    "unreached" | "diagnostics" | "entries"
  >;
  readonly sourcesOf: WalkedNamespace["sourcesOf"];
  readonly diagnostics: readonly StructureDiagnostic[];
}> {
  const id = getNamespaceId(scope, name);
  const { strictness, namespaces } = options;
  const group = layout?.nature === "recursive";
  const diagnostics: StructureDiagnostic[] = [];

  function report(diagnostic: StructureDiagnostic) {
    diagnostics.push(diagnostic);
  }

  function listStrays(
    assigned: Parameters<typeof listStrayFiles>[0],
  ): readonly StrayFile[] {
    return listStrayFiles(assigned).map((file) => classifyStray(name, file));
  }

  const roleResolver = createStructureRoleResolver({
    name,
    filesystem,
    roles,
    defined,
  });

  const { rolesFor } = roleResolver;
  const rolesIn = new Map<Directory, ResolvedRoles>();
  const indexFile = getIndexFile(rolesFor([]));
  const entryFile = getEntryFile(rolesFor([]));

  const classifyMirror = tests === undefined
    ? undefined
    : createMirrorClassifier(tests);

  if (tests !== undefined) {
    diagnostics.push(...listTestsRootDiagnostics(scope, name, tests));
  }

  const rootDeclaration = namespaces[namespaceRoot];
  const spansDirectories = directories.length > 1;

  function roleResolverOf(directory: Directory) {
    if (!spansDirectories || roles === undefined) {
      return roleResolver;
    }

    const own = directoryRoles.get(directory);

    if (own === undefined) {
      throw new Error(
        `The ${name} namespace spans ${directory}, which its host gave no roles`,
      );
    }

    return createStructureRoleResolver({
      name,
      filesystem,
      roles: own,
      defined,
    });
  }

  const walked = await Promise.all(
    directories.map(
      async ({ directory, options: directoryOptions, qualified }) => {
        const declaration = directoryOptions.namespaces[namespaceRoot];
        const scopes = declaration?.roles.enable ?? [];
        const directoryRoleResolver = roleResolverOf(directory);
        const directoryRolesFor = directoryRoleResolver.rolesFor;

        const domainResolver = createStructureDomainResolver({
          namespace: id,
          filesystem,
          options: directoryOptions,
          group,
          entryFile,
          domainContract,
          rolesFor: directoryRolesFor,
          listStrays,
          report,
        });

        const walk = createStructureWalker({
          filesystem,
          options: directoryOptions,
          group,
          layoutEntries: layout?.nature === "static"
            ? layout.entries
            : undefined,
          indexFile: getIndexFile(directoryRolesFor([])),
          rolesIn,
          roleResolver: directoryRoleResolver,
          domainResolver,
          classifyMirror,
          listStrays,
          stops: [
            ...listForeignPlacements(placements, directory).map(
              ({ dir }) => dir,
            ),
            ...directories
              .map((other) => other.directory)
              .filter((other) => other.startsWith(`${directory}/`)),
          ],
        });

        const children = await walk(directory, namespaceRoot, {
          kind: "root",
          layers: declaration?.layers,
          ...object.defined({ childKind: declaration?.children }),
          scopes,
          owned: scopes,
          structured: false,
          source: declaration?.source ?? "inferred",
          location: freeze({
            namespace: name,
            lineage: freeze([
              freeze({
                name: basename(directory),
                path: directory,
                kind: "namespace" as const,
              }),
            ]),
            roles: freeze([]),
          }),
        });

        const rootRoles = directoryRolesFor(scopes);

        rolesIn.set(directory, rootRoles);

        const assigned = await assignRoleFiles(
          filesystem,
          directory,
          rootRoles,
        );

        return {
          directory,
          qualified,
          declaration,
          domainResolver,
          children,
          roleFiles: groupRoleFiles(assigned),
          strays: listStrays(assigned),
        };
      },
    ),
  );

  function sourcesOf(path: Directory) {
    return walked
      .map(({ domainResolver }) => domainResolver.sourcesOf(path))
      .find((found) => found !== undefined);
  }

  const children = flat(walked.map((each) => each.children));

  if (layout?.nature === "static") {
    diagnostics.push(...listLayoutDiagnostics(id, layout, children));
  }

  const rootRoleFiles = spansDirectories ? {} : (walked[0]?.roleFiles ?? {});
  const rootStrays = spansDirectories ? [] : (walked[0]?.strays ?? []);

  const resolvedRoot: StructureNode = freeze({
    path: namespaceRoot,
    name,
    kind: "namespace",
    source: rootDeclaration?.source ?? "inferred",
    ...(group ? { group: true as const } : {}),
    ...describeNamespace(rootDeclaration),
    ...(keys(rootRoleFiles).length === 0 ? {} : { roleFiles: rootRoleFiles }),
    ...(rootStrays.length === 0 ? {} : { strays: rootStrays }),
    children: spansDirectories
      ? walked.map((each): StructureNode => {
          const directoryName = posix.relative(scope, each.directory);

          const layer = getStructureLayer(
            directoryName,
            rootDeclaration?.layers,
          );

          return freeze({
            path: each.directory,
            name: directoryName,
            kind: "directory",
            source: each.declaration?.source ?? "inferred",
            ...object.defined({ layer }),
            ...(each.qualified ? { qualified: true as const } : {}),
            ...describeNamespace(each.declaration),
            ...(keys(each.roleFiles).length === 0
              ? {}
              : { roleFiles: each.roleFiles }),
            ...(each.strays.length === 0 ? {} : { strays: each.strays }),
            children: each.children,
          });
        })
      : children,
  });

  const structureRoles = listStructureRoles(
    resolvedRoot,
    walked.map(({ directory }) => directory),
    rolesIn,
  );

  const dropped = new Map<Directory, ReadonlySet<string>>();

  for (const { path, collects } of collectStructureNodes(resolvedRoot)) {
    const invalid = (collects ?? []).filter((role) => {
      const contract = getOwn(structureRoles, role)?.contract;

      return contract === undefined || !contract.public || !contract.collected;
    });

    if (invalid.length > 0) {
      dropped.set(path, new Set(invalid));
    }

    const source = sourcesOf(path)?.collects;

    for (const role of invalid) {
      report(
        freeze({
          severity: "error",
          code: "collected-role-not-public",
          message: `${path} collects the role ${role}, which is not a public collected role of its environment; dropping it from its collects`,
          blocking: true,
          namespace: id,
          files: freeze(assemble(source?.files)),
          ...object.defined({ config: source?.config }),
        }),
      );
    }
  }

  const collectedRoot = dropped.size === 0
    ? resolvedRoot
    : dropCollects(resolvedRoot, dropped);

  const rootNode = strictness === "loose"
    ? loosenStructureNode(
        collectedRoot,
        layout?.nature === "derived" ? "mirror" : "domain",
      )
    : collectedRoot;

  const sorted = sort(diagnostics, (left, right) => {
    return left.message.localeCompare(right.message);
  });

  return freeze({
    structure: freeze({
      name,
      dirs,
      indexFile,
      entryFile,
      strictness,
      ...object.defined({ layout }),
      root: rootNode,
      unclassified: collectStructureNodes(rootNode).filter(
        ({ kind }) => kind === "unclassified",
      ),
      roles: structureRoles,
      rolesIn: freeze(record([...rolesIn])),
    }),
    sourcesOf,
    diagnostics: freeze(sorted),
  });
}
