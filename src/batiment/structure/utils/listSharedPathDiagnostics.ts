import { posix } from "node:path";

import { filter, flatMap, includes, join, map } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { freeze } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { namespaceMetadataFile } from "#batiment/scopes/constants";
import { collectStructureNodes } from "#batiment/structure/utils/collectStructureNodes.ts";
import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import type { StructureDiagnostic } from "#batiment/report";
import type { NamespaceStructure } from "#batiment/structure/types";

export function listSharedPathDiagnostics(
  id: string,
  namespace: Pick<NamespaceStructure, "dirs" | "root">,
): readonly StructureDiagnostic[] {
  const directories = listNamespaceDirectories(namespace);

  const qualified = filter(directories, ({ node }) => node.qualified === true);

  const collisions = flatMap(
    flatMap(
      filter(directories, ({ node }) => {
        return node.qualified !== true;
      }),
      ({ node }) => {
        return node.children;
      },
    ),
    (member) => {
      return map(
        filter(qualified, ({ node }) => {
          return (
            node.name === member.name ||
            startsWith(node.name, `${member.name}/`)
          );
        }),
        ({ node }) => {
          const files = [member.path, node.path];

          return freeze({
            severity: "error" as const,
            code: "qualified-address-collision" as const,
            message: `${member.path} is addressed as ${member.name}, which the qualified directory ${node.path} addresses its members under, in the ${id} namespace: rename or move ${member.path}`,
            blocking: true as const,
            namespace: id,
            path: member.path,
            files: freeze(files),
          });
        },
      );
    },
  );

  const held = flatMap(directories, ({ node }) => {
    if (node.qualified === true) {
      return [];
    }

    return map(
      filter(collectStructureNodes(node), (each) => {
        return (
          includes(node.children, each) ||
          each.kind === "domain" ||
          each.kind === "namespace"
        );
      }),
      (each) => {
        return { path: posix.relative(node.path, each.path), node: each };
      },
    );
  });

  const shared = filter(
    [...groupByToMap(held, ({ path }) => path)],
    ([, holders]) => holders.length > 1,
  );

  const sharedPaths = new Set(map(shared, ([path]) => path));

  function isBelowShared(path: string): boolean {
    const parent = posix.dirname(path);

    return parent !== "." && (sharedPaths.has(parent) || isBelowShared(parent));
  }

  return freeze([
    ...collisions,
    ...map(
      filter(shared, ([path]) => {
        return !isBelowShared(path);
      }),
      ([path, holders]) => {
        const files = map(holders, ({ node }) => node.path);

        return freeze({
          severity: "error" as const,
          code: "shared-structure-path" as const,
          message: `${join(files, " and ")} hold the same path ${path} in several directories of the ${id} namespace, which address their members by name alone: rename or move all but one, or set \`qualified\` in the ${namespaceMetadataFile} of their directories to address each member under its directory name`,
          blocking: true as const,
          namespace: id,
          path: files[0],
          files: freeze(files),
        });
      },
    ),
  ]);
}
