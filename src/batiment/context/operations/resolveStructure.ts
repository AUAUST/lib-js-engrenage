import { freeze, object } from "@auaust/toolkit";
import { filter, find, join, map } from "@auaust/toolkit/array";
import { record } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import { freezeNamespace } from "#batiment/context/operations/freezeNamespace.ts";
import { resolveNamespaceStructure } from "#batiment/context/operations/resolveNamespaceStructure.ts";
import { getNamespaceId, type StructureContract } from "#batiment/scopes";
import {
  listDirectoriesRootDiagnostics,
  listNamespaceDirectories,
  listStructureDiagnostics,
  listUnreachedDeclarations,
  mergeStructureMetadata,
  selectDirectoryDeclarations,
  type AddressResolver,
  type createStrayClassifier,
  type DeclaredNamespace,
  type DeclaredStructure,
  type NamespaceStructure,
  type ResolvedStructure,
  type StructureMetadata,
  type StructureOptions,
  type TestsContext,
} from "#batiment/structure";
import { projectRoot } from "#batiment/structure/constants";
import { getOptionKey } from "#foundation/options";
import type { EnvironmentPlacements } from "#batiment/environments";
import type { ReadableFilesystem } from "#batiment/files";
import type { StructureDiagnostic } from "#batiment/report";
import type { Directory } from "#types";

const namespaceRoot = ".";

async function resolveNamespace({
  filesystem,
  scope,
  placements,
  addresses,
  structureContract,
  namespace,
  classifyStray,
  tests,
}: {
  filesystem: ReadableFilesystem;
  scope: Directory;
  placements: EnvironmentPlacements;
  addresses: AddressResolver | undefined;
  structureContract: StructureContract;
  namespace: DeclaredNamespace;
  classifyStray: ReturnType<typeof createStrayClassifier>;
  tests?: TestsContext;
}): Promise<NamespaceStructure | undefined> {
  const {
    name,
    key,
    dirs,
    active,
    option,
    layout,
    roles,
    directoryRoles,
    origins,
  } = namespace;

  if (!option.enabled || !active) {
    return;
  }

  if (namespace.declared === undefined || namespace.read === undefined) {
    throw new Error(
      `The structured ${name} environment carries no declared structure or metafiles`,
    );
  }

  const id = getNamespaceId(scope, name);
  const { defined, optionPaths, ...declared } = namespace.declared;
  const { read } = namespace;
  const { optOut, strictness } = option;

  const mirrored = tests === undefined
    ? []
    : map(read.metadata, ({ files }) => {
        return freeze({
          severity: "error" as const,
          code: "mirrored-metafile" as const,
          message: `${join(files, ", ")} describes the mirrored ${id} environment, whose structure follows its counterparts; ignoring every metafile of ${id}`,
          blocking: true as const,
          namespace: id,
          files,
        });
      });

  const metadata = tests === undefined ? read.metadata : [];
  const directories = filter(dirs, (directory) => directory !== projectRoot);
  const { [namespaceRoot]: rootDeclaration, ...below } = declared.namespaces;
  const diagnostics: StructureDiagnostic[] = [];

  function merge(
    declarations: DeclaredStructure,
    located: readonly StructureMetadata[],
    paths: Readonly<Record<Directory, OptionPath>> = optionPaths,
  ) {
    const merged = mergeStructureMetadata({
      namespaceName: id,
      key,
      declared: declarations,
      metadata: located,
      optionPaths: paths,
      origins,
    });

    diagnostics.push(...merged.diagnostics);

    return merged;
  }

  function toOptions({
    namespaces,
    domains,
  }: Pick<StructureOptions, "namespaces" | "domains">): StructureOptions {
    return {
      namespaces,
      domains,
      optOut,
      strictness,
    };
  }

  const spansDirectories = directories.length > 1;

  if (spansDirectories) {
    diagnostics.push(
      ...listDirectoriesRootDiagnostics({
        namespace: id,
        scope,
        directories,
        placements,
        declaration: rootDeclaration,
        configOf(field) {
          const path = [
            ...(optionPaths[namespaceRoot] ?? [namespaceRoot]),
            field,
          ];

          const origin = origins.get(getOptionKey(path));

          return freeze(
            object.defined({
              key,
              path,
              origin,
            }),
          );
        },
      }),
    );
  }

  const single = spansDirectories ? undefined : merge(declared, metadata);

  const perDirectory = map(
    selectDirectoryDeclarations({
      scope,
      directories: spansDirectories ? directories : [],
      metadata,
      declared: { namespaces: below, domains: declared.domains },
      optionPaths,
    }),
    (selected) => {
      return {
        ...selected,
        merged: merge(
          selected.declared,
          filter(
            metadata,
            (located) => located.directory === selected.directory,
          ),
          selected.optionPaths,
        ),
      };
    },
  );

  const directoryOptions = single === undefined
    ? perDirectory
    : map(directories, (directory) => {
        return {
          directory,
          qualifiedName: undefined,
          merged: single,
        };
      });

  const rootMerged = (
    single ??
    merge(
      {
        namespaces: rootDeclaration === undefined
          ? {}
          : {
              [namespaceRoot]: { ...rootDeclaration, children: undefined },
            },
        domains: {},
      },
      [],
    )
  );

  const walked = await resolveNamespaceStructure({
    name,
    filesystem,
    scope,
    placements,
    dirs,
    options: toOptions(rootMerged),
    directories: map(
      directoryOptions,
      ({ directory, qualifiedName, merged }) => {
        return {
          directory,
          options: toOptions(merged),
          qualified: qualifiedName !== undefined,
        };
      },
    ),
    roles,
    directoryRoles,
    defined,
    structureContract,
    layout,
    classifyStray,
    ...object.defined({ tests }),
  });

  const addressed = addresses?.({
    ...walked.structure,
    id,
    sourcesOf: walked.sourcesOf,
  });

  const structure = {
    ...walked.structure,
    entries: addressed?.entries ?? {},
    unreached: listUnreachedDeclarations(
      single === undefined
        ? map(perDirectory, (each) => {
            const { directory, qualifiedName, merged } = each;

            const node = find(
              listNamespaceDirectories(walked.structure),
              (listed) => listed.directory === directory,
            )?.node;

            if (node === undefined) {
              throw new Error(`${name} walked ${directory} into no node`);
            }

            return {
              directory,
              node,
              prefix: qualifiedName,
              declared: each.declared,
              merged,
              metadata: filter(metadata, (located) => {
                return located.directory === directory;
              }),
            };
          })
        : [
            {
              directory: directories[0] ?? projectRoot,
              node: walked.structure.root,
              prefix: undefined,
              declared,
              merged: single,
              metadata,
            },
          ],
    ),
  };

  return {
    ...structure,
    diagnostics: [
      ...read.diagnostics,
      ...mirrored,
      ...diagnostics,
      ...walked.diagnostics,
      ...(addressed?.diagnostics ?? []),
      ...listStructureDiagnostics(id, structure),
    ],
  };
}

function mirrorOf({ option, layout }: DeclaredNamespace): boolean | undefined {
  if (layout?.nature !== "derived") {
    return;
  }

  return option.enabled && option.mirror === true;
}

export async function resolveStructure({
  filesystem,
  scope,
  placements,
  addresses,
  structureContract,
  namespaces,
  classifyStray,
}: {
  filesystem: ReadableFilesystem;
  scope: Directory;
  placements: EnvironmentPlacements;
  addresses: AddressResolver | undefined;
  structureContract: StructureContract;
  namespaces: readonly DeclaredNamespace[];
  classifyStray: ReturnType<typeof createStrayClassifier>;
}): Promise<ResolvedStructure> {
  const counterparts = filter(namespaces, (namespace) => {
    return mirrorOf(namespace) === undefined;
  });

  const structures = new Map<string, NamespaceStructure | undefined>();

  for (const namespace of counterparts) {
    structures.set(
      namespace.name,
      await resolveNamespace({
        filesystem,
        scope,
        placements,
        addresses,
        structureContract,
        namespace,
        classifyStray,
      }),
    );
  }

  const tests = record(
    map(counterparts, ({ name, dirs }) => {
      return [name, { dirs, structure: structures.get(name) }] as const;
    }),
  );

  for (const namespace of namespaces) {
    const mirror = mirrorOf(namespace);

    if (mirror !== undefined) {
      structures.set(
        namespace.name,
        await resolveNamespace({
          filesystem,
          scope,
          placements,
          addresses,
          structureContract,
          namespace,
          classifyStray,
          tests: { mirror, namespaces: tests },
        }),
      );
    }
  }

  return freeze(
    record(
      map(namespaces, ({ name }) => {
        return [name, freezeNamespace(structures.get(name))] as const;
      }),
    ),
  );
}
