import { posix } from "node:path";

import { camel } from "@auaust/toolkit";
import { entries, getOwn } from "@auaust/toolkit/object";

import {
  collectStructureNodes,
  getRootDirectory,
  type NamespaceStructure,
} from "#batiment/structure/index.ts";
import type { ReexportMode } from "#batiment/roles/index.ts";
import type { BarrelExport } from "#tools/typescript/types/BarrelExport.ts";
import type { BarrelPlan } from "#tools/typescript/types/BarrelPlan.ts";
import type { File } from "#types/File.ts";

const subpathPrefix = "./";

function toNamespace(subpath: string): string {
  return camel(subpath.slice(subpathPrefix.length).replaceAll("/", " "));
}

function reexportAs(
  file: File,
  modes: readonly ReexportMode[],
  namespace: string,
  typeOnly: boolean,
): BarrelExport[] {
  return modes.map((mode) => {
    return {
      file,
      ...(mode === "namespace" ? { name: namespace } : {}),
      ...(typeOnly ? { typeOnly } : {}),
    };
  });
}

export function listRootReexports(
  environment: NamespaceStructure,
  entryFile: File,
  roleBarrels: readonly BarrelPlan[],
): BarrelExport[] {
  const { roles, indexFile } = environment;

  const owner = getRootDirectory(environment)?.node;

  if (owner === undefined) {
    return [];
  }

  const subpaths = new Map(
    entries(environment.entries).map(([subpath, file]) => {
      return [file, subpath] as const;
    }),
  );

  const barrels = new Set(roleBarrels.map(({ file }) => file));

  const domainExports = collectStructureNodes(owner)
    .filter((node) => {
      return node.kind === "domain" && node.public === true;
    })
    .flatMap((domain) => {
      const entry = posix.join(domain.path, entryFile);
      const subpath = subpaths.get(entry);

      if (subpath === undefined) {
        throw new Error(`${entry} has no package subpath`);
      }

      return reexportAs(
        entry,
        domain.reexport ?? [],
        toNamespace(subpath),
        false,
      );
    });

  const roleExports = owner.children.flatMap((node) => {
    const contract = node.kind === "role" && node.role !== undefined
      ? getOwn(roles, node.role)?.contract
      : undefined;

    const barrel = posix.join(node.path, indexFile);

    return contract?.reexport !== undefined && barrels.has(barrel)
      ? reexportAs(
          barrel,
          contract.reexport,
          camel(node.name),
          contract.typeOnly,
        )
      : [];
  });

  return [...domainExports, ...roleExports];
}
