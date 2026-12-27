import { flat, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { entries, freeze, getOwn, values } from "@auaust/toolkit/object";

import { resolveRoles } from "#batiment/roles";
import { getNamespaceId, type Scope } from "#batiment/scopes";
import { rootScope } from "#batiment/scopes/constants";
import { filesIn } from "#foundation/filesystem";
import { readDirectoryRoles } from "#project/structure/operations/readDirectoryRoles.ts";
import type { NamespaceStructure } from "#batiment/structure";
import type { LoadedConfig } from "#project/config";
import type { MappedNamespace } from "#project/structure/types";

/**
 * Lists the active structured top-level namespaces of every scope, each with the
 * roles its own scope's config gives it.
 */
export async function listMappedNamespaces(
  config: LoadedConfig,
): Promise<readonly MappedNamespace[]> {
  const context = await config.resolve("structure.context");

  const { tree, namespaces } = await context.discover();

  async function listScope({
    key,
    dir,
  }: Scope): Promise<readonly MappedNamespace[]> {
    const [structures, scoped] = await awaitAll([
      context.walk(dir),
      key === rootScope ? config : config.context.scope(dir),
    ]);

    const [roles, contract] = await awaitAll([
      scoped.resolve("environmentRoles"),
      scoped.resolve("roles.contract"),
    ]);

    async function mapNamespace(
      name: string,
      structure: NamespaceStructure,
      rootFiles: readonly string[],
    ): Promise<MappedNamespace> {
      const declared = await readDirectoryRoles(scoped, name);

      const directoryRoles = new Map(
        map([...declared], ([directory, directoryRole]) => {
          return [
            directory,
            resolveRoles({ ...directoryRole, namespace: name }),
          ] as const;
        }),
      );

      return freeze({
        id: getNamespaceId(key, name),
        structure,
        paths: freeze([...filesIn(structure.dirs, "**"), ...rootFiles]),
        roles: getOwn(roles, name),
        contract,
        directoryRoles,
      });
    }

    return awaitAll(
      flatMap(entries(structures), ([name, structure]) => {
        const discovered = getOwn(getOwn(namespaces, dir) ?? {}, name);

        return structure === undefined || discovered?.active !== true
          ? []
          : [mapNamespace(name, structure, discovered.rootFiles)];
      }),
    );
  }

  return freeze(flat(await awaitAll(map(values(tree.scopes), listScope))));
}
