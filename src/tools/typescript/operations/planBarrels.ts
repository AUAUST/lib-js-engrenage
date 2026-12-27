import { posix } from "node:path";

import { filter, filterMap, flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { values } from "@auaust/toolkit/object";

import { rootScope } from "#batiment/scopes/constants";
import {
  collectStructureNodes,
  getRootDirectory,
  getRootEntryFile,
  type NamespaceStructure,
  type ResolvedStructure,
} from "#batiment/structure";
import { createModuleMatcher } from "#tools/typescript/operations/createModuleMatcher.ts";
import { isGeneratedBarrel } from "#tools/typescript/operations/isGeneratedBarrel.ts";
import { listCollectedModules } from "#tools/typescript/operations/listCollectedModules.ts";
import { listDomainModules } from "#tools/typescript/operations/listDomainModules.ts";
import { planIndexBarrels } from "#tools/typescript/operations/planIndexBarrels.ts";
import { routeRoleBarrels } from "#tools/typescript/operations/routeRoleBarrels.ts";
import { isCollected } from "#tools/typescript/utils/isCollected.ts";
import { listRootReexports } from "#tools/typescript/utils/listRootReexports.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { ConfigResolver } from "#project/config";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelPlan } from "#tools/typescript/types";
import type { File } from "#types";

async function isHandWritten(
  filesystem: Filesystem,
  file: File,
): Promise<boolean> {
  return (
    (await filesystem.exists(file)) &&
    !(await isGeneratedBarrel(filesystem, file))
  );
}

async function planRootEntry(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  entryFile: File,
  roleBarrels: readonly BarrelPlan[],
): Promise<BarrelPlan[]> {
  const file = getRootEntryFile(environment);
  const owner = getRootDirectory(environment)?.node;

  if (
    file === undefined ||
    owner === undefined ||
    (await isHandWritten(filesystem, file))
  ) {
    return [];
  }

  const reexports = listRootReexports(environment, entryFile, roleBarrels);

  return reexports.length === 0
    ? []
    : [
        {
          file,
          node: owner,
          modules: [],
          reexports,
        },
      ];
}

async function planEnvironment(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  isModule: ModuleMatcher,
): Promise<BarrelPlan[]> {
  const { root, indexFile, entryFile } = environment;

  const barrels = await planIndexBarrels(filesystem, environment, isModule);

  if (entryFile === undefined) {
    return barrels;
  }

  const entryOnly = await awaitAll(
    map(collectStructureNodes(root), async (node) => {
      const hasGeneratedEntry = (
        node.kind === "domain" &&
        node.public === true &&
        (indexFile === undefined ||
          !(await filesystem.exists(posix.join(node.path, indexFile)))) &&
        !(await isHandWritten(filesystem, posix.join(node.path, entryFile)))
      );

      return hasGeneratedEntry ? [node] : [];
    }),
  );

  const domainEntries = await awaitAll(
    map(flat(entryOnly), async (domain): Promise<BarrelPlan> => {
      const own = await listDomainModules(
        filesystem,
        domain,
        environment,
        (_, contract) => isCollected(contract),
        isModule,
      );

      const collected = await listCollectedModules(
        filesystem,
        environment,
        domain.collects ?? [],
        isModule,
      );

      const listed = new Set(map(own, ({ file }) => file));

      return {
        file: posix.join(domain.path, entryFile),
        node: domain,
        ...(await routeRoleBarrels(filesystem, environment, domain, {
          modules: [
            ...own,
            ...filter(collected, ({ file }) => !listed.has(file)),
          ],
          accepts: (_, contract) => isCollected(contract),
          isModule,
        })),
      };
    }),
  );

  return [
    ...barrels,
    ...domainEntries,
    ...(await planRootEntry(filesystem, environment, entryFile, barrels)),
  ];
}

/**
 * The barrels of the scope `config` resolves, `structure` its walk, whose paths
 * start at the project root.
 */
export async function planBarrels(
  config: ConfigResolver,
  structure: ResolvedStructure,
): Promise<readonly BarrelPlan[]> {
  const [
    {
      context: { filesystem },
    },
    isModule,
  ] = await awaitAll([config.context.scope(rootScope), createModuleMatcher(config)]);

  const plans = await awaitAll(
    filterMap(values(structure), (environment) => {
      if (environment !== undefined) {
        return planEnvironment(filesystem, environment, isModule);
      }
    }),
  );

  return flat(plans);
}
