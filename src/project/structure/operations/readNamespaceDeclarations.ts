import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import type { OptionOrigin, OptionPath } from "@auaust/nexus/options";

import {
  flattenStructure,
  listDeclaredOptionPaths,
  listKindConflictPaths,
} from "#batiment/structure";
import { getOptionKey } from "#foundation/options";
import { readDirectoryRoles } from "#project/structure/operations/readDirectoryRoles.ts";
import { readEnvironmentRoles } from "#project/structure/operations/readEnvironmentRoles.ts";
import { readStructureOption } from "#project/structure/operations/readStructureOption.ts";
import type { NamespaceDeclarations } from "#batiment/context";
import type { ConfigResolver } from "#project/config";

async function readOrigins(
  config: ConfigResolver,
  key: string,
  paths: readonly OptionPath[],
): Promise<ReadonlyMap<string, OptionOrigin>> {
  const origins = await awaitAll(
    map(paths, async (path) => {
      return [getOptionKey(path), await config.origin(key, path)] as const;
    }),
  );

  return new Map(origins);
}

/**
 * What the config declares of the top-level namespace `name`: its structure
 * flattened, its roles, and the layer setting each option declaring a member.
 */
export async function readNamespaceDeclarations(
  config: ConfigResolver,
  name: string,
): Promise<NamespaceDeclarations> {
  const key = `${name}.options`;

  const { option, layout } = await readStructureOption(config, name);

  if (!option.enabled) {
    return {
      name,
      key,
      option,
      layout,
      roles: undefined,
      directoryRoles: new Map(),
      declared: undefined,
      origins: new Map(),
    };
  }

  const root = [name, "structure"];

  const kindOrigins = await readOrigins(
    config,
    key,
    listKindConflictPaths({ root, structure: option.structure }),
  );

  const declared = flattenStructure({
    namespaceName: name,
    root,
    structure: option.structure,
    origins: kindOrigins,
  });

  const origins = layout?.nature === "derived"
    ? new Map<string, OptionOrigin>()
    : await readOrigins(
        config,
        key,
        listDeclaredOptionPaths({
          declared,
          optionPaths: declared.optionPaths,
        }),
      );

  return {
    name,
    key,
    option,
    layout,
    roles: await readEnvironmentRoles(config, name),
    directoryRoles: await readDirectoryRoles(config, name),
    declared,
    origins,
  };
}
