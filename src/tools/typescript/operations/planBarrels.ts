import { posix } from "node:path";

import { filterMap } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import {
  collectStructureNodes,
  getRootDirectory,
  getRootEntryFile,
  type NamespaceStructure,
  type ResolvedStructure,
} from "#batiment/structure/index.ts";
import { createModuleMatcher } from "#tools/typescript/operations/createModuleMatcher.ts";
import { isGeneratedBarrel } from "#tools/typescript/operations/isGeneratedBarrel.ts";
import { listCollectedModules } from "#tools/typescript/operations/listCollectedModules.ts";
import { listDomainModules } from "#tools/typescript/operations/listDomainModules.ts";
import { planIndexBarrels } from "#tools/typescript/operations/planIndexBarrels.ts";
import { isCollected } from "#tools/typescript/utils/isCollected.ts";
import { listRootReexports } from "#tools/typescript/utils/listRootReexports.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { ConfigResolver } from "#project/config/index.ts";
import type { BarrelPlan } from "#tools/typescript/types/BarrelPlan.ts";
import type { ModuleMatcher } from "#tools/typescript/types/ModuleMatcher.ts";
import type { File } from "#types/File.ts";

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

  const entryOnly = await Promise.all(
    collectStructureNodes(root).map(async (node) => {
      const hasGeneratedEntry = (
        node.kind === "domain" &&
        node.public === true &&
        !(await filesystem.exists(posix.join(node.path, indexFile))) &&
        !(await isHandWritten(filesystem, posix.join(node.path, entryFile)))
      );

      return hasGeneratedEntry ? [node] : [];
    }),
  );

  const domainEntries = await Promise.all(
    entryOnly.flat().map(async (domain): Promise<BarrelPlan> => {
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

      const listed = new Set(own.map(({ file }) => file));

      return {
        file: posix.join(domain.path, entryFile),
        node: domain,
        modules: [...own, ...collected.filter(({ file }) => !listed.has(file))],
        reexports: [],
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
 * The barrels of the scope `config` resolves, `structure` its walk.
 */
export async function planBarrels(
  config: ConfigResolver,
  structure: ResolvedStructure,
): Promise<readonly BarrelPlan[]> {
  const { filesystem } = config.context;

  const isModule = await createModuleMatcher(config);

  const plans = await Promise.all(
    filterMap(values(structure), (environment) => {
      if (environment !== undefined) {
        return planEnvironment(filesystem, environment, isModule);
      }
    }),
  );

  return plans.flat();
}
