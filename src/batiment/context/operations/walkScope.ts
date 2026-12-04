import { getOwn } from "@auaust/toolkit/object";

import { readStructureMetadata } from "#batiment/context/operations/readStructureMetadata.ts";
import { resolveStructure } from "#batiment/context/operations/resolveStructure.ts";
import type { ContextDiscovery } from "#batiment/context/types/ContextDiscovery.ts";
import type { ScopeDeclarations } from "#batiment/context/types/ScopeDeclarations.ts";
import type {
  DeclaredNamespace,
  ResolvedStructure,
} from "#batiment/structure/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { Directory } from "#types/Directory.ts";

export async function walkScope({
  dir,
  declarations,
  discovery,
  filesystem,
}: {
  dir: Directory;
  declarations: ScopeDeclarations;
  discovery: ContextDiscovery;
  filesystem: Filesystem;
}): Promise<ResolvedStructure> {
  const instances = getOwn(discovery.tree.scopes, dir)?.namespaces ?? [];

  const namespaces = await Promise.all(
    declarations.namespaces.map(
      async (namespace): Promise<DeclaredNamespace> => {
        const { name, declared } = namespace;

        const placement = instances.find((instance) => instance.name === name);

        if (placement === undefined) {
          throw new Error(
            `Scope "${dir}" declares the namespace ${name}, none of its active top-level namespaces`,
          );
        }

        const { dirs } = placement;

        const read = declared === undefined
          ? undefined
          : await readStructureMetadata({
              namespace: name,
              filesystem,
              dirs,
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
    filesystem,
    scope: dir,
    placements: discovery.environments.placements,
    internals: declarations.internals,
    namespaces,
  });
}
