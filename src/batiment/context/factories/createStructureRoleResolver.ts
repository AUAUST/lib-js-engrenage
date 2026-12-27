import { join } from "node:path";

import { freeze, object } from "@auaust/toolkit";
import {
  filter,
  find,
  flatMap,
  includes,
  map,
  join as toolkitJoin,
} from "@auaust/toolkit/array";
import { memoize } from "@auaust/toolkit/function";
import { record, values } from "@auaust/toolkit/object";

import { listStructureFiles } from "#batiment/context/operations/listStructureFiles.ts";
import { listStructureFilesAtAnyDepth } from "#batiment/context/operations/listStructureFilesAtAnyDepth.ts";
import {
  fillRolePlaceholders,
  isLocatedRoleFile,
  resolveRoles,
  type NamespaceRoles,
  type ResolvedRoles,
  type RoleLocation,
  type RoleRegistry,
} from "#batiment/roles";
import { noRoles } from "#batiment/roles/constants";
import {
  constrainsFileRole,
  getLocalRoleName,
  getStructureCardinality,
  listNamedFileRoles,
  matchFileRole,
  type StructureNode,
  type StructureParent,
} from "#batiment/structure";
import type { StructureRoleResolver } from "#batiment/context/apis";
import type { ReadableFilesystem } from "#batiment/files";
import type { Directory, Glob } from "#types";

const anyFile: Glob = "**";

export function createStructureRoleResolver({
  name,
  filesystem,
  roles,
  defined,
}: {
  name: string;
  filesystem: ReadableFilesystem;
  roles: NamespaceRoles | undefined;
  defined: RoleRegistry | undefined;
}): StructureRoleResolver {
  const rolesFor = memoize(
    (scopes: readonly string[]): ResolvedRoles => {
      return roles === undefined
        ? noRoles
        : resolveRoles({
            ...roles,
            namespace: name,
            ...object.defined({ defined }),
            scopes,
          });
    },
    (scopes) => toolkitJoin(scopes, "\0"),
  );

  function roleOf(
    directory: string,
    parent: StructureParent,
  ): string | undefined {
    const { roles: contracts, aliases } = rolesFor(parent.scopes);
    const aliased = aliases[directory];
    const local = aliased ?? directory;

    const role = find(
      [
        ...filter(parent.owned, (owned) => getLocalRoleName(owned) === local),
        local,
      ],
      (candidate) => contracts[candidate] !== undefined,
    );

    if (role === undefined || contracts[role]?.file !== undefined) {
      return;
    }

    return aliased === undefined && includes(values(aliases), role)
      ? undefined
      : role;
  }

  function metadataOf(role: string, scopes: readonly string[]) {
    const { purpose, debt, effects } = rolesFor(scopes).roles[role] ?? {};

    return object.defined({
      purpose,
      debt,
      effects,
    });
  }

  function resolveFileNames(
    owner: string,
    scopes: readonly string[],
    location: RoleLocation,
  ): Pick<StructureNode, "fileNames"> {
    const { roles: contracts } = rolesFor(scopes);

    const resolved = flatMap(contracts[owner]?.roles ?? [], (nested) => {
      const file = contracts[nested]?.file;

      return file === undefined || !isLocatedRoleFile(file)
        ? []
        : [[nested, freeze(fillRolePlaceholders(file, location))] as const];
    });

    return resolved.length === 0 ? {} : { fileNames: freeze(record(resolved)) };
  }

  async function roleCardinality(
    path: Directory,
    role: string,
    {
      scopes,
      structured,
      fileNames,
    }: {
      scopes: readonly string[];
      structured: boolean;
      fileNames?: StructureNode["fileNames"];
    },
  ): Promise<Pick<StructureNode, "cardinality">> {
    const roles = rolesFor(scopes);
    const contract = roles.roles[role];

    if (contract === undefined) {
      return {};
    }

    const named = structured
      ? listNamedFileRoles(
          contract.roles ?? [],
          (name) => roles.roles[name],
          fileNames,
        )
      : [];

    // @debt the directory role passes as a `NamedFileRole` matching any file; a location-constraint type naming file and directory roles alike would state it
    const owned = filter(
      [
        ...named,
        {
          name: role,
          contract,
          globs: [anyFile],
        },
      ],
      constrainsFileRole,
    );

    if (owned.length === 0) {
      return {};
    }

    // @debt counts every file of the directory, test files included, which the entity index and barrels hold in no role: the walk receives no test file patterns
    const files = structured
      ? await listStructureFiles(filesystem, path)
      : await listStructureFilesAtAnyDepth(filesystem, path);

    return getStructureCardinality(
      map(files, (file) => {
        return [
          join(path, file),
          matchFileRole(file, {
            named,
            enclosing: role,
            roles,
          }),
        ] as const;
      }),
      owned,
    );
  }

  return {
    rolesFor,
    roleOf,
    metadataOf,
    resolveFileNames,
    roleCardinality,
  };
}
