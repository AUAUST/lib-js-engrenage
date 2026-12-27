import { basename, dirname } from "node:path";

import { filter, find, join, some } from "@auaust/toolkit/array";
import { getOwn, keys, values } from "@auaust/toolkit/object";

import {
  collectStructureNodes,
  getRootDirectory,
  getRootEntryFile,
  listNamespaceDirectories,
  type NamespaceStructure,
  type StructureNode,
} from "#batiment/structure";
import { domainsBlock } from "#tools/typescript/constants";
import { createModuleMatcher } from "#tools/typescript/operations/createModuleMatcher.ts";
import { listCollectedModules } from "#tools/typescript/operations/listCollectedModules.ts";
import { listDomainModules } from "#tools/typescript/operations/listDomainModules.ts";
import { planIndexBarrels } from "#tools/typescript/operations/planIndexBarrels.ts";
import { routeRoleBarrels } from "#tools/typescript/operations/routeRoleBarrels.ts";
import { isBelow } from "#tools/typescript/utils/isBelow.ts";
import { listRootReexports } from "#tools/typescript/utils/listRootReexports.ts";
import type { ResolvedRoleContract } from "#batiment/roles";
import type { Filesystem } from "#foundation/filesystem";
import type { ConfigResolver } from "#project/config";
import type { ModuleMatcher } from "#project/environments";
import type { BarrelPlan } from "#tools/typescript/types";
import type { Directory, File } from "#types";

async function planDomainsBlock(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  file: File,
  isModule: ModuleMatcher,
): Promise<BarrelPlan> {
  const { entryFile } = environment;
  const rootEntry = getRootEntryFile(environment);
  const owner = getRootDirectory(environment)?.node;

  if (
    entryFile === undefined ||
    rootEntry === undefined ||
    owner === undefined
  ) {
    throw new Error(
      `The barrel marker "${domainsBlock}" of ${file} fills only an environment root entry, which its environment lacks`,
    );
  }

  if (file !== rootEntry) {
    throw new Error(
      `The barrel marker "${domainsBlock}" of ${file} fills only the environment root entry, ${rootEntry}`,
    );
  }

  const roleBarrels = await planIndexBarrels(filesystem, environment, isModule);

  return {
    file,
    node: owner,
    modules: [],
    reexports: listRootReexports(environment, entryFile, roleBarrels),
  };
}

// @debt a block naming a collected role lists it across the environment, while the generated entry of an entry-only domain lists it in that domain only, so `collected` scopes differently in blocks and in whole files
async function listBlockExports(
  filesystem: Filesystem,
  environment: NamespaceStructure,
  { owner, directory }: { owner: StructureNode; directory: Directory },
  role: string,
  contract: ResolvedRoleContract,
  isModule: ModuleMatcher,
): Promise<Pick<BarrelPlan, "modules" | "reexports">> {
  if (contract.collected) {
    return {
      modules: await listCollectedModules(
        filesystem,
        environment,
        [role],
        isModule,
      ),
      reexports: [],
    };
  }

  const modules = await listDomainModules(
    filesystem,
    owner,
    environment,
    (name) => name === role,
    isModule,
  );

  return routeRoleBarrels(filesystem, environment, owner, {
    modules: filter(modules, ({ file }) => isBelow(directory, file)),
    accepts: (name) => name === role,
    isModule,
  });
}

export async function planBarrelBlock(
  config: ConfigResolver,
  file: File,
  role: string,
): Promise<BarrelPlan> {
  const { filesystem } = config.context;

  const structure = await config.resolve("structure");

  const environment = find(values(structure), (candidate) => {
    return some(candidate?.dirs, (directory) => isBelow(directory, file));
  });

  if (environment === undefined) {
    throw new Error(`${file} lies in no environment of the structure`);
  }

  const isModule = await createModuleMatcher(config);

  if (role === domainsBlock) {
    return planDomainsBlock(filesystem, environment, file, isModule);
  }

  const contract = getOwn(environment.roles, role)?.contract;

  if (contract === undefined) {
    throw new Error(
      `Unknown role "${role}" in the barrel marker of ${file}, expected one of: ${join(keys(environment.roles), ", ")}`,
    );
  }

  if (
    basename(file) === environment.indexFile &&
    contract.surface === "modules"
  ) {
    throw new Error(
      `The role "${role}" has surface "modules": other domains import its modules directly, so ${file} lists none; remove its "@barrel ${role}" marker`,
    );
  }

  const directory = dirname(file);

  const owner = (
    find(listNamespaceDirectories(environment), (top) => {
      return top.directory === directory;
    })?.node ??
    find(collectStructureNodes(environment.root), (node) => {
      return node.path === directory;
    })
  );

  if (owner === undefined) {
    throw new Error(`${file} sits in no domain of the structure`);
  }

  return {
    file,
    node: owner,
    ...(await listBlockExports(
      filesystem,
      environment,
      { owner, directory },
      role,
      contract,
      isModule,
    )),
  };
}
