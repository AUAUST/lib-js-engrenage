import {
  treeEntry,
  type TreeEntry,
  type TreeNode,
} from "@auaust/extendo/reports";
import { assemble } from "@auaust/toolkit/array";

import { describeStray } from "#batiment/structure/utils/describeStray.ts";
import { findStructureAliases } from "#batiment/structure/utils/findStructureAliases.ts";
import { listNodeViolations } from "#batiment/structure/utils/listNodeViolations.ts";
import { renderStructureLabel } from "#batiment/structure/utils/renderStructureLabel.ts";
import type {
  Alias,
  NamespaceStructure,
  StrayFile,
  StructureNode,
} from "#batiment/structure/types";

const strayLabels = {
  "unselected-language": "unselected language",
  "mislocated-file": "mislocated",
  "unclassified-file": "unclassified",
} as const satisfies Record<StrayFile["code"], string>;

interface TreeRow {
  readonly line: string;
  readonly node?: StructureNode;
}

// @debt one `detailed` flag branches row selection, labels and kinds across every helper; two row policies sharing the drawing would keep each output's rules in one place
interface TreeOptions {
  readonly aliases: ReadonlyMap<string, string>;
  readonly detailed: boolean;
  readonly groupLabel: string | undefined;
  readonly globalRoles: ReadonlyMap<StructureNode, readonly string[]>;
}

function renderGlobalRoles(
  node: StructureNode,
  { globalRoles }: TreeOptions,
): readonly string[] {
  const roles = globalRoles.get(node) ?? [];

  return roles.length === 0 ? [] : [`(global roles: ${roles.join(" ")})`];
}

function listDiagnostics(node: StructureNode): TreeRow[] {
  return [
    ...(node.strays ?? []).map((stray) => {
      return `${stray.file}  ${strayLabels[stray.code]} (${describeStray(stray) ?? "file outside any role"})`;
    }),
    ...listNodeViolations(node),
  ].map((line) => {
    return { line };
  });
}

function listRows(node: StructureNode, options: TreeOptions): TreeRow[] {
  if (options.detailed) {
    return [
      ...listDiagnostics(node),
      ...node.children.map((child) => {
        return {
          line: renderStructureLabel({ node: child, ...options }),
          node: child,
        };
      }),
    ];
  }

  if (node.kind === "mirror") {
    return [];
  }

  return node.children
    .filter(({ kind, purpose, debt }) => {
      return (
        kind === "namespace" ||
        kind === "directory" ||
        kind === "mirror" ||
        (kind === "domain" && (purpose !== undefined || debt !== undefined))
      );
    })
    .map((child) => {
      return {
        line: renderStructureLabel({
          node: child,
          ...options,
          inlined: child.kind === "domain",
          extras: renderGlobalRoles(child, options),
        }),
        node: child,
      };
    });
}

function listNodes(node: StructureNode, options: TreeOptions): TreeNode[] {
  return listRows(node, options).map(({ line, node: child }) => {
    return {
      label: line,
      children: child === undefined ? [] : listNodes(child, options),
    };
  });
}

export function createStructureTree({
  namespace,
  id = namespace.name,
  aliases,
  globalRoles = new Map(),
  detailed = false,
}: {
  namespace: NamespaceStructure;
  id?: string;
  aliases: readonly Alias[];
  globalRoles?: ReadonlyMap<StructureNode, readonly string[]>;
  detailed?: boolean;
}): TreeEntry {
  const { root } = namespace;

  const spansDirectories = root.children.some(({ kind }) => {
    return kind === "directory";
  });

  const options = {
    aliases: findStructureAliases(namespace, aliases),
    detailed,
    groupLabel: namespace.layout?.nature === "recursive"
      ? namespace.layout.node.label
      : undefined,
    globalRoles,
  };

  return treeEntry([
    {
      label: renderStructureLabel({
        node: root,
        ...options,
        name: spansDirectories ? id : `${namespace.dirs.join("/ ")}/`,
        extras: assemble(
          detailed && [`(${namespace.strictness})`],
          renderGlobalRoles(root, options),
        ),
      }),
      children: listNodes(root, options),
    },
  ]);
}
