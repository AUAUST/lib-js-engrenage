import { flatMap } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { renderNamespaceMap } from "#batiment/structure/utils/renderNamespaceMap.ts";
import { renderProjectMap } from "#batiment/structure/utils/renderProjectMap.ts";
import type { ResolvedEffects } from "#batiment/effects";
import type { ResolvedRoles, RoleContract } from "#batiment/roles";
import type { ScopeTree } from "#batiment/scopes";
import type {
  Alias,
  ImportGrants,
  NamespaceDescription,
  ResolvedStructure,
} from "#batiment/structure/types";
import type { Directory, Globs } from "#types";

/**
 * Describes every scope's structured namespaces, if any, inputs keyed by
 * namespace ID: an overview named `name`, then each one's map, which the overview
 * links in `directory`.
 */
export function describeNamespaces({
  name,
  directory,
  notice,
  structure,
  paths,
  tree,
  grants,
  patterns,
  roles,
  contracts,
  directoryRoles,
  effects,
  aliases,
}: {
  name: string;
  directory: Directory;
  notice: string;
  structure: ResolvedStructure;
  paths: Readonly<Partial<Record<string, Globs>>>;
  tree: ScopeTree;
  grants: ImportGrants;
  patterns: Readonly<Partial<Record<string, Globs>>>;
  roles: Readonly<Partial<Record<string, ResolvedRoles>>>;
  contracts: Readonly<Partial<Record<string, RoleContract>>>;
  directoryRoles: Readonly<
    Partial<Record<string, ReadonlyMap<Directory, ResolvedRoles>>>
  >;
  effects: ResolvedEffects;
  aliases: readonly Alias[];
}): readonly NamespaceDescription[] {
  const maps = flatMap(entries(structure), ([id, namespace]) => {
    return namespace === undefined
      ? []
      : {
          name: `${name}/${id}`,
          paths: paths[id] ?? [],
          text: renderNamespaceMap({
            id,
            namespace,
            roles: roles[id],
            directoryRoles: directoryRoles[id] ?? new Map(),
            aliases,
          }),
        };
  });

  if (maps.length === 0) {
    return [];
  }

  return [
    {
      name,
      paths: flatMap(maps, (map) => map.paths),
      text: renderProjectMap({
        notice,
        structure,
        tree,
        grants,
        patterns,
        roles,
        contracts,
        effects,
        directory: `${directory}/${name}`,
      }),
    },
    ...maps,
  ];
}
