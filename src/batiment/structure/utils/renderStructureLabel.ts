import { renderDebtNote } from "#batiment/structure/utils/renderDebtNote.ts";
import { renderEffectCeilings } from "#batiment/structure/utils/renderEffectCeilings.ts";
import type { StructureNode } from "#batiment/structure/types/StructureNode.ts";

function members(node: StructureNode): StructureNode[] {
  return node.children.filter(({ kind }) => {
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

function renderName(node: StructureNode): string {
  const collects = node.collects === undefined || node.collects.length === 0
    ? ""
    : `[collects: ${node.collects.join(" ")}]`;

  const publicRoles = node.publicRoles === undefined
    ? ""
    : `[public: ${node.publicRoles.join(" ")}]`;

  const directory = (
    node.kind === "namespace" ||
    node.kind === "directory" ||
    node.kind === "mirror"
  );

  return `${node.name}${directory ? "/" : ""}${node.public === true ? "*" : ""}${collects}${publicRoles}`;
}

function inline(node: StructureNode): string {
  const children = members(node);

  return children.length === 0
    ? renderName(node)
    : `${renderName(node)}{${children.map(inline).join(" ")}}`;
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
  const plain = detailed ? [] : members(node).filter(isPlain);

  return [
    name ?? (inlined ? inline(node) : renderName(node)),
    detailed || node.kind !== "domain" ? aliases.get(node.path) : undefined,
    node.layers?.join(" < "),
    node.relation === "isolated" ? "[isolated]" : undefined,
    node.childKind === "domains" ? "[domains]" : undefined,
    plain.length === 0 ? undefined : plain.map(inline).join(" "),
    describeKind(node, detailed, groupLabel),
    detailed ? `[${node.source}]` : undefined,
    node.purpose,
    renderDebtNote(node.debt),
    ...extras,
  ]
    .filter((part) => part !== undefined)
    .join("  ");
}
