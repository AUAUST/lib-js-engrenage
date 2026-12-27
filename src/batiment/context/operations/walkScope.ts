import { find, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOwn } from "@auaust/toolkit/object";

import { createUnignoredFilesystem } from "#batiment/context/factories/createUnignoredFilesystem.ts";
import { readStructureMetadata } from "#batiment/context/operations/readStructureMetadata.ts";
import { resolveStructure } from "#batiment/context/operations/resolveStructure.ts";
import { getNamespaceId } from "#batiment/scopes";
import {
  createStrayClassifier,
  type DeclaredNamespace,
  type ResolvedStructure,
} from "#batiment/structure";
import type {
  ContextDiscovery,
  ScopeDeclarations,
} from "#batiment/context/types";
import type { ReadableFilesystem } from "#batiment/files";
import type { Directory } from "#types";

export async function walkScope({
  dir,
  declarations,
  discovery,
  filesystem,
}: {
  dir: Directory;
  declarations: ScopeDeclarations;
  discovery: ContextDiscovery;
  filesystem: ReadableFilesystem;
}): Promise<ResolvedStructure> {
  const unignored = createUnignoredFilesystem(filesystem, discovery.ignored);

  const instances = getOwn(discovery.tree.scopes, dir)?.namespaces ?? [];

  const namespaces = await awaitAll(
    map(
      declarations.namespaces,
      async (namespace): Promise<DeclaredNamespace> => {
        const { name, declared } = namespace;

        const placement = find(instances, (instance) => instance.name === name);

        if (placement === undefined) {
          throw new Error(
            `Scope "${dir}" declares the namespace ${name}, none of its active top-level namespaces`,
          );
        }

        const { dirs } = placement;

        const read = declared === undefined
          ? undefined
          : await readStructureMetadata({
              namespace: getNamespaceId(dir, name),
              filesystem: unignored,
              dirs,
              structureContract: discovery.structureContract,
            });

        return {
          ...namespace,
          dirs,
          active: true,
          read,
        };
      },
    ),
  );

  return resolveStructure({
    filesystem: unignored,
    scope: dir,
    placements: discovery.environments.placements,
    addresses: declarations.addresses,
    structureContract: discovery.structureContract,
    namespaces,
    classifyStray: createStrayClassifier({
      scope: dir,
      namespaces,
      languages: discovery.languages,
      registered: discovery.environments.registered,
      placements: discovery.environments.placements,
    }),
  });
}
