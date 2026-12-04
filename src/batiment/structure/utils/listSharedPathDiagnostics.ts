import { posix } from "node:path";

import { freeze } from "@auaust/toolkit/object";

import { namespaceMetadataFile } from "#batiment/scopes/constants";
import { collectStructureNodes } from "#batiment/structure/utils/collectStructureNodes.ts";
import { listNamespaceDirectories } from "#batiment/structure/utils/listNamespaceDirectories.ts";
import type { StructureDiagnostic } from "#batiment/report";
import type { NamespaceStructure } from "#batiment/structure/types";

export function listSharedPathDiagnostics(
  namespace: Pick<NamespaceStructure, "name" | "dirs" | "root">,
): readonly StructureDiagnostic[] {
  const directories = listNamespaceDirectories(namespace);

  const qualified = directories.filter(({ node }) => node.qualified === true);

  const collisions = directories
    .filter(({ node }) => node.qualified !== true)
    .flatMap(({ node }) => node.children)
    .flatMap((member) => {
      return qualified
        .filter(({ node }) => {
          return (
            node.name === member.name || node.name.startsWith(`${member.name}/`)
          );
        })
        .map(({ node }) => {
          const files = [member.path, node.path];

          return freeze({
            severity: "error" as const,
            code: "qualified-address-collision" as const,
            message: `${member.path} is addressed as ${member.name}, which the qualified directory ${node.path} addresses its members under, in the ${namespace.name} namespace: rename or move ${member.path}`,
            blocking: true as const,
            namespace: namespace.name,
            path: member.path,
            files: freeze(files),
          });
        });
    });

  const held = directories.flatMap(({ node }) => {
    if (node.qualified === true) {
      return [];
    }

    return collectStructureNodes(node)
      .filter((each) => {
        return (
          node.children.includes(each) ||
          each.kind === "domain" ||
          each.kind === "namespace"
        );
      })
      .map((each) => {
        return { path: posix.relative(node.path, each.path), node: each };
      });
  });

  const shared = [...Map.groupBy(held, ({ path }) => path)].filter(
    ([, holders]) => holders.length > 1,
  );

  const sharedPaths = new Set(shared.map(([path]) => path));

  function isBelowShared(path: string): boolean {
    const parent = posix.dirname(path);

    return parent !== "." && (sharedPaths.has(parent) || isBelowShared(parent));
  }

  return freeze([
    ...collisions,
    ...shared
      .filter(([path]) => !isBelowShared(path))
      .map(([path, holders]) => {
        const files = holders.map(({ node }) => node.path);

        return freeze({
          severity: "error" as const,
          code: "shared-structure-path" as const,
          message: `${files.join(" and ")} hold the same path ${path} in several directories of the ${namespace.name} namespace, which address their members by name alone: rename or move all but one, or set \`qualified\` in the ${namespaceMetadataFile} of their directories to address each member under its directory name`,
          blocking: true as const,
          namespace: namespace.name,
          path: files[0],
          files: freeze(files),
        });
      }),
  ]);
}
