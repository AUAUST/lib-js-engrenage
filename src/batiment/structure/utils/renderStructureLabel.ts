import { filter, join, map } from "@auaust/toolkit/array";

import { renderDebtNote } from "#batiment/structure/utils/renderDebtNote.ts";
import { renderEffectCeilings } from "#batiment/structure/utils/renderEffectCeilings.ts";
import type { StructureNode } from "#batiment/structure/types";

function members(node: StructureNode): StructureNode[] {
  return filter(node.children, ({ kind }) => {
    return kind === "domain" || kind === "namespace";
  });
}

function isPlain(node: StructureNode): boolean {
  return (
    node.kind === "domain" &&
    node.purpose === undefined &&
    node.debt === undefined
  );
}

function renderName(node: StructureNode, name?: string): string {
  const collects = node.collects === undefined || node.collects.length === 0
    ? ""
    : `[collects: ${join(node.collects, " ")}]`;

  const publicRoles = node.publicRoles === undefined
    ? ""
    : `[public: ${join(node.publicRoles, " ")}]`;

  const enabledRoles = node.enabledRoles === undefined
    ? ""
    : `[enables: ${join(node.enabledRoles, " ")}]`;

  const directory = (
    node.kind === "namespace" ||
    node.kind === "directory" ||
    node.kind === "mirror"
  );

  return `${name ?? `${node.name}${directory ? "/" : ""}`}${node.public === true ? "*" : ""}${collects}${publicRoles}${enabledRoles}`;
}

function inline(node: StructureNode): string {
  const children = members(node);

  return children.length === 0
    ? renderName(node)
    : `${renderName(node)}{${join(map(children, inline), " ")}}`;
}

function describeKind(
  node: StructureNode,
  detailed: boolean,
  groupLabel: string | undefined,
): string | undefined {
  const level = node.effects === undefined
    ? undefined
    : renderEffectCeilings(node.effects);

  const effects = level === undefined ? "" : ` (${level})`;

  const kinds = {
    namespace: undefined,
    directory: undefined,
    domain: node.group === true && groupLabel !== undefined
      ? groupLabel
      : "domain",
    role: node.role === undefined || node.role === node.name
      ? `role${effects}`
      : `role ${node.role}${effects}`,
    mirror: `mirrors ${node.mirror === undefined ? node.name : node.mirror.path}`,
    unclassified: node.reason === undefined
      ? "unclassified"
      : `unclassified (${node.reason})`,
  } satisfies Record<StructureNode["kind"], string | undefined>;

  return detailed || node.kind === "mirror" ? kinds[node.kind] : undefined;
}

export function renderStructureLabel({
  node,
  aliases,
  detailed,
  groupLabel,
  name,
  inlined = false,
  extras = [],
}: {
  node: StructureNode;
  aliases: ReadonlyMap<string, string>;
  detailed: boolean;
  groupLabel?: string | undefined;
  name?: string;
  inlined?: boolean;
  extras?: readonly string[];
}): string {
  const plain = detailed ? [] : filter(members(node), isPlain);

  return join(
    filter(
      [
        inlined ? inline(node) : renderName(node, name),
        detailed || node.kind !== "domain" ? aliases.get(node.path) : undefined,
        join(node.layers, " < "),
        node.relation === "isolated" ? "[isolated]" : undefined,
        node.childKind === "domains" ? "[domains]" : undefined,
        plain.length === 0 ? undefined : join(map(plain, inline), " "),
        describeKind(node, detailed, groupLabel),
        detailed ? `[${node.source}]` : undefined,
        node.purpose,
        renderDebtNote(node.debt),
        ...extras,
      ],
      (part) => part !== undefined,
    ),
    "  ",
  );
}
