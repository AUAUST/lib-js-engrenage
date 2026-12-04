import { posix } from "node:path";

import { freeze } from "@auaust/toolkit/object";

import {
  listForeignPlacements,
  type EnvironmentPlacements,
} from "#batiment/environments/index.ts";
import { namespaceMetadataFile } from "#batiment/scopes/constants.ts";
import { fallbackLayer } from "#batiment/structure/constants.ts";
import type {
  OptionSource,
  StructureDiagnostic,
} from "#batiment/report/index.ts";
import type { DeclaredStructure } from "#batiment/structure/types/DeclaredStructure.ts";
import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";

function isWithin(path: Directory, directory: Directory): boolean {
  return path === directory || path.startsWith(`${directory}/`);
}

export function listDirectoriesRootDiagnostics({
  namespace,
  scope,
  directories,
  placements,
  declaration,
  configOf,
}: {
  namespace: string;
  scope: Directory;
  directories: Directories;
  placements: EnvironmentPlacements;
  declaration: DeclaredStructure["namespaces"][string] | undefined;
  configOf(field: "children" | "layers" | "roles"): OptionSource;
}): readonly StructureDiagnostic[] {
  const located = {
    severity: "error",
    blocking: true,
    namespace,
    files: freeze([]),
  } as const;

  const names = directories.map((directory) => {
    return posix.relative(scope, directory);
  });

  const unknownLayers = (declaration?.layers ?? []).filter((layer) => {
    return layer !== fallbackLayer && !names.includes(layer);
  });

  const nested = directories.flatMap((outer) => {
    const foreign = listForeignPlacements(placements, outer);

    return directories
      .filter((inner) => {
        return (
          inner.startsWith(`${outer}/`) &&
          !foreign.some(({ dir }) => isWithin(inner, dir))
        );
      })
      .map((inner) => [outer, inner] as const);
  });

  return freeze([
    ...(declaration?.children === undefined
      ? []
      : [
          freeze({
            ...located,
            code: "directories-root-children" as const,
            message: `${namespace} spans the directories ${names.join(", ")}, so its root holds directories and takes no children; set children in each directory's ${namespaceMetadataFile}`,
            config: configOf("children"),
          }),
        ]),
    ...(declaration === undefined || declaration.roles.enable.length === 0
      ? []
      : [
          freeze({
            ...located,
            code: "directories-root-roles" as const,
            message: `${namespace} spans the directories ${names.join(", ")}, so its root enables no roles, ignoring ${declaration.roles.enable.join(", ")}; enable them in each directory's ${namespaceMetadataFile}`,
            config: configOf("roles"),
          }),
        ]),
    ...(unknownLayers.length === 0
      ? []
      : [
          freeze({
            ...located,
            code: "unknown-directory-layer" as const,
            message: `${namespace} orders its directories ${names.join(", ")} with root layers naming ${unknownLayers.join(", ")}, none of them; name only its directories, or ${fallbackLayer} for the rest`,
            config: configOf("layers"),
          }),
        ]),
    ...nested.map(([outer, inner]) => {
      return freeze({
        ...located,
        code: "nested-namespace-directory" as const,
        message: `${inner} lies inside ${outer}, another directory of the ${namespace} namespace, with no other environment's placement between: drop it from that namespace's directories, or place another environment between them`,
        path: inner,
      });
    }),
  ]);
}
