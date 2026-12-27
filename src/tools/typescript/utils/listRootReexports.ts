import { posix } from "node:path";

import { camel } from "@auaust/toolkit";
import { filter, flatMap, map } from "@auaust/toolkit/array";
import { entries, getOwn } from "@auaust/toolkit/object";

import {
  collectStructureNodes,
  getRootDirectory,
  type NamespaceStructure,
} from "#batiment/structure";
import type { ReexportMode } from "#batiment/typescript";
import type { BarrelExport, BarrelPlan } from "#tools/typescript/types";
import type { File } from "#types";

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
  return map(modes, (mode) => {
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
    map(entries(environment.entries), ([subpath, file]) => {
      return [file, subpath] as const;
    }),
  );

  const barrels = new Set(map(roleBarrels, ({ file }) => file));

  const domainExports = flatMap(
    filter(collectStructureNodes(owner), (node) => {
      return node.kind === "domain" && node.public === true;
    }),
    (domain) => {
      const entry = posix.join(domain.path, entryFile);
      const subpath = subpaths.get(entry);

      if (subpath === undefined) {
        throw new Error(`${entry} has no package subpath`);
      }

      return reexportAs(
        entry,
        domain.contributed?.reexport ?? [],
        toNamespace(subpath),
        false,
      );
    },
  );

  if (indexFile === undefined) {
    return domainExports;
  }

  const roleExports = flatMap(owner.children, (node) => {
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
