import { entries } from "@auaust/toolkit/object";

import { renderNamespaceMap } from "#batiment/structure/utils/renderNamespaceMap.ts";
import { renderProjectMap } from "#batiment/structure/utils/renderProjectMap.ts";
import type { ResolvedEffects } from "#batiment/effects";
import type { ResolvedRoles } from "#batiment/roles";
import type { ScopeTree } from "#batiment/scopes";
import type {
  Alias,
  ImportGrants,
  NamespaceDescription,
  ResolvedStructure,
} from "#batiment/structure/types";
import type { Directory, Globs } from "#types";

/**
 * Describes the structured namespaces, if any: an overview named `name`,
 * opening with `notice`, then each namespace's map, which the overview links in
 * `directory` by its name with `.md`.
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
  directoryRoles: Readonly<
    Partial<Record<string, ReadonlyMap<Directory, ResolvedRoles>>>
  >;
  effects: ResolvedEffects;
  aliases: readonly Alias[];
}): readonly NamespaceDescription[] {
  const maps = entries(structure).flatMap(([id, namespace]) => {
    return namespace === undefined
      ? []
      : {
          name: `${name}/${id}`,
          paths: paths[id] ?? [],
          text: renderNamespaceMap({
            name: id,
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
      paths: maps.flatMap((map) => map.paths),
      text: renderProjectMap({
        notice,
        structure,
        tree,
        grants,
        patterns,
        roles,
        effects,
        directory: `${directory}/${name}`,
      }),
    },
    ...maps,
  ];
}
