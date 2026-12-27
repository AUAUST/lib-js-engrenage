import { posix } from "node:path";

import {
  assemble,
  filter,
  flatMap,
  includes,
  join,
  map,
  some,
} from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import {
  listForeignPlacements,
  type EnvironmentPlacements,
} from "#batiment/environments";
import { namespaceMetadataFile } from "#batiment/scopes/constants";
import { fallbackLayer } from "#batiment/structure/constants";
import type { OptionSource, StructureDiagnostic } from "#batiment/report";
import type { DeclaredStructure } from "#batiment/structure/types";
import type { Directories, Directory } from "#types";

function isWithin(path: Directory, directory: Directory): boolean {
  return path === directory || startsWith(path, `${directory}/`);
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

  const names = map(directories, (directory) => {
    return posix.relative(scope, directory);
  });

  const unknownLayers = filter(declaration?.layers ?? [], (layer) => {
    return layer !== fallbackLayer && !includes(names, layer);
  });

  const nested = flatMap(directories, (outer) => {
    const foreign = listForeignPlacements(placements, outer);

    return map(
      filter(directories, (inner) => {
        return (
          startsWith(inner, `${outer}/`) &&
          !some(foreign, ({ dir }) => isWithin(inner, dir))
        );
      }),
      (inner) => [outer, inner] as const,
    );
  });

  return freeze(
    assemble(
      declaration?.children !== undefined && [
        freeze({
          ...located,
          code: "directories-root-children" as const,
          message: `${namespace} spans the directories ${join(names, ", ")}, so its root holds directories and takes no children; set children in each directory's ${namespaceMetadataFile}`,
          config: configOf("children"),
        }),
      ],
      !(declaration === undefined || declaration.roles.enable.length === 0) && [
        freeze({
          ...located,
          code: "directories-root-roles" as const,
          message: `${namespace} spans the directories ${join(names, ", ")}, so its root enables no roles, ignoring ${join(declaration.roles.enable, ", ")}; enable them in each directory's ${namespaceMetadataFile}`,
          config: configOf("roles"),
        }),
      ],
      unknownLayers.length !== 0 && [
        freeze({
          ...located,
          code: "unknown-directory-layer" as const,
          message: `${namespace} orders its directories ${join(names, ", ")} with root layers naming ${join(unknownLayers, ", ")}, none of them; name only its directories, or ${fallbackLayer} for the rest`,
          config: configOf("layers"),
        }),
      ],
      map(nested, ([outer, inner]) => {
        return freeze({
          ...located,
          code: "nested-namespace-directory" as const,
          message: `${inner} lies inside ${outer}, another directory of the ${namespace} namespace, with no other environment's placement between: drop it from that namespace's directories, or place another environment between them`,
          path: inner,
        });
      }),
    ),
  );
}
